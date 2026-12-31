import Utils from '../utils.js';
import {
  AdbCredentialManagerLike,
  AdbLike,
  ManagedDeviceInfo,
  UsbInstanceLike,
  WebUsbDeviceLike,
  WebUsbDeviceManagerLike,
  WebUsbObserverLike,
  YaWebAdbModules,
  loadYaWebAdb,
  onYaWebAdbReset,
  sanitizeToken,
} from './types.js';
import type { YaWebAdbSocket } from './socket.js';
import { bridgeNetAndAdbSocket, connectTcpDevice } from './tcpBridge.js';
import { ensureUsbDeviceConnected, formatUsbPath, isUsbTransportError, wrapUsbDeviceClose } from './usbConnector.js';
import { YaWebAdbForwardManager } from './forwardManager.js';

export { bridgeNetAndAdbSocket };

const debug = Utils.debug('adb:yawebadb');

/**
 * Coordinates `ya-webadb` device discovery, authentication, port forwarding, and idle lifecycle.
 */
export class YaWebAdbManager {
  private static instance: YaWebAdbManager | null = null;

  public static getInstance(): YaWebAdbManager {
    if (!YaWebAdbManager.instance) {
      YaWebAdbManager.instance = new YaWebAdbManager();
    }
    return YaWebAdbManager.instance;
  }

  public static resetInstance(): void {
    if (YaWebAdbManager.instance) {
      void YaWebAdbManager.instance.killAll();
      YaWebAdbManager.instance = null;
    }
  }

  private devices = new Map<string, ManagedDeviceInfo>();
  private forwardManager = new YaWebAdbForwardManager();
  private trackerListeners = new Set<(devices: ManagedDeviceInfo[]) => void>();
  private activeSockets = new Set<YaWebAdbSocket>();
  private reverseTunnels = new Map<AdbLike, Map<string, string>>();
  private idleTimer: ReturnType<typeof setTimeout> | null = null;
  private nextTransportId = 1;
  private credentialManager: AdbCredentialManagerLike | null = null;
  private deviceManager: WebUsbDeviceManagerLike | null = null;
  private usbInstance: UsbInstanceLike | null = null;
  private observer: WebUsbObserverLike | null = null;
  private observerDispose: (() => void) | null = null;
  private trackerPort = 5037;
  private usbResetPending = false;

  private async getModules(): Promise<YaWebAdbModules> {
    const mods = await loadYaWebAdb();
    if (!mods) {
      throw new Error('ya-webadb optional dependencies are not available');
    }
    return mods;
  }

  private async getCredentialManager(): Promise<AdbCredentialManagerLike> {
    if (!this.credentialManager) {
      const { credentialNodejs } = await this.getModules();
      const storage = new credentialNodejs.TangoNodeJsStorage();
      this.credentialManager = new credentialNodejs.AdbWebCryptoCredentialManager(storage);
    }
    return this.credentialManager;
  }

  private resetDeviceManager(): void {
    if (this.observerDispose) {
      this.observerDispose();
    }
    this.deviceManager = null;
    this.usbInstance = null;
    this.usbResetPending = false;
  }

  private async getDeviceManager(forceFresh = false): Promise<WebUsbDeviceManagerLike> {
    if (forceFresh || this.usbResetPending) {
      this.resetDeviceManager();
    }
    if (!this.deviceManager) {
      const { webusb, usb } = await this.getModules();
      this.usbInstance =
        (usb.WebUSB ? new usb.WebUSB({ allowAllDevices: true }) : null) ||
        usb.usb ||
        usb.default?.usb ||
        null;
      if (!this.usbInstance) {
        throw new Error('USB instance is not available');
      }
      this.deviceManager = new webusb.AdbDaemonWebUsbDeviceManager(this.usbInstance);
    }
    return this.deviceManager!;
  }

  private upsertUsbDevice(usbDev: WebUsbDeviceLike): { entry: ManagedDeviceInfo; staleAdb?: AdbLike } {
    wrapUsbDeviceClose(usbDev, this.usbInstance);
    const serial = usbDev.serial || 'unknown';
    const newPath = formatUsbPath(usbDev);
    let entry = this.devices.get(serial);
    let staleAdb: AdbLike | undefined;
    if (!entry) {
      const modelFallback = sanitizeToken(usbDev.name || usbDev.raw?.productName, 'unknown');
      entry = {
        serial,
        state: 'device',
        path: newPath,
        product: modelFallback,
        model: modelFallback,
        device: modelFallback,
        transportId: String(this.nextTransportId++),
        isTcp: false,
        detached: false,
        usbDevice: usbDev,
      };
      this.devices.set(serial, entry);
    } else {
      const prevRaw = entry.usbDevice?.raw;
      const nextRaw = usbDev.raw;
      const handleChanged =
        prevRaw?.handle !== undefined &&
        nextRaw?.handle !== undefined &&
        prevRaw.handle !== nextRaw.handle;
      const usbReplaced = entry.path !== newPath || handleChanged;
      if (usbReplaced) {
        if (entry.adb) {
          staleAdb = entry.adb;
          entry.adb = undefined;
          entry.connectingPromise = undefined;
        }
        if (prevRaw?.opened && prevRaw !== nextRaw) {
          void prevRaw.close().catch(() => {});
        }
        entry.usbDevice = usbDev;
        entry.path = newPath;
      } else if (!entry.adb && !entry.connectingPromise) {
        entry.usbDevice = usbDev;
        entry.path = newPath;
      }
      if (!entry.detached && !entry.adb && !entry.connectingPromise && entry.state === 'offline') {
        entry.state = 'device';
      }
    }
    return { entry, staleAdb };
  }

  private handleUsbDisconnected(entry: ManagedDeviceInfo, adbInstance: AdbLike, err?: unknown): void {
    void this.removeReverseTunnels(adbInstance).catch(() => {});
    if (err && isUsbTransportError(err)) {
      debug('Resetting WebUSB device manager after USB transport error on %s: %s', entry.serial, (err as Error)?.message || err);
      this.usbResetPending = true;
      if (this.trackerListeners.size > 0) {
        this.resetDeviceManager();
        void this.ensureObserver(this.trackerPort)
          .then(() => this.syncDevices(this.trackerPort))
          .then(() => this.notifyTrackers())
          .catch((refreshErr) => {
            debug('USB recovery refresh failed: %s', (refreshErr as Error)?.message || refreshErr);
          });
      }
    }
  }

  private ensureUsbConnected(entry: ManagedDeviceInfo, port = 5037, waitForAuth = true, stopNativeAdbServerOnUsbBusy = false): Promise<AdbLike | null> {
    return ensureUsbDeviceConnected({
      entry,
      port,
      waitForAuth,
      stopNativeAdbServerOnUsbBusy,
      getModules: () => this.getModules(),
      getCredentialManager: () => this.getCredentialManager(),
      getDeviceManager: () => this.getDeviceManager(),
      onStateChange: () => this.notifyTrackers(),
      onDisconnected: (adbInstance, err) => this.handleUsbDisconnected(entry, adbInstance, err),
    });
  }

  public async syncDevices(port = 5037, connectUsb = false, stopNativeAdbServerOnUsbBusy = false): Promise<ManagedDeviceInfo[]> {
    let usbDevices: WebUsbDeviceLike[];
    try {
      const devMgr = await this.getDeviceManager();
      usbDevices = await devMgr.getDevices();
    } catch (err) {
      debug('USB getDevices failed (%s); resetting WebUSB device manager and retrying once', (err as Error)?.message || err);
      const freshDevMgr = await this.getDeviceManager(true);
      usbDevices = await freshDevMgr.getDevices();
    }

    const seenUsbSerials = new Set<string>();

    for (const usbDev of usbDevices) {
      const serial = usbDev.serial || 'unknown';
      seenUsbSerials.add(serial);
      const { entry, staleAdb } = this.upsertUsbDevice(usbDev);
      if (staleAdb) {
        await this.closeAdbInstance(staleAdb);
      }
      if (connectUsb && !entry.adb && !entry.detached) {
        await this.ensureUsbConnected(entry, port, false, stopNativeAdbServerOnUsbBusy);
      }
    }

    for (const [serial, entry] of this.devices.entries()) {
      if (!entry.isTcp && !seenUsbSerials.has(serial)) {
        this.devices.delete(serial);
        await this.closeDeviceAdb(entry);
      }
    }

    return Array.from(this.devices.values());
  }

  public async getDeviceAdb(serial: string, port = 5037, stopNativeAdbServerOnUsbBusy = false): Promise<AdbLike> {
    const entry = await this.getDeviceInfo(serial, port);
    if (entry.detached) {
      throw new Error(`device '${serial}' is detached`);
    }
    if (entry.adb) {
      return entry.adb;
    }
    if (!entry.isTcp) {
      try {
        const adb = await this.ensureUsbConnected(entry, port, true, stopNativeAdbServerOnUsbBusy);
        if (!adb) {
          throw new Error(`device '${serial}' is ${entry.state}`);
        }
        return adb;
      } catch (err) {
        if (!isUsbTransportError(err)) {
          throw err;
        }
        debug('USB connect failed for %s (%s); resetting WebUSB device manager and retrying once', serial, (err as Error)?.message || err);
        await this.closeDeviceAdb(entry);
        this.resetDeviceManager();
        await this.syncDevices(port);
        const refreshed = this.devices.get(serial);
        if (!refreshed || refreshed.detached) {
          throw err;
        }
        const adb = await this.ensureUsbConnected(refreshed, port, true, stopNativeAdbServerOnUsbBusy);
        if (!adb) {
          throw new Error(`device '${serial}' is ${refreshed.state}`);
        }
        return adb;
      }
    }
    throw new Error(`device '${serial}' is offline`);
  }

  public async getDeviceInfo(serial: string, port = 5037): Promise<ManagedDeviceInfo> {
    let entry = this.devices.get(serial);
    if (!entry) {
      await this.syncDevices(port);
      entry = this.devices.get(serial);
    }
    if (!entry) {
      throw new Error(`device '${serial}' not found`);
    }
    return entry;
  }

  private async ensureObserver(port: number): Promise<void> {
    if (this.observer) return;
    try {
      const devMgr = await this.getDeviceManager();
      this.observer = await devMgr.trackDevices();
      const onDeviceChange = () => {
        void this.syncDevices(port).then(() => this.notifyTrackers()).catch((err) => {
          debug('USB device refresh failed: %s', (err as Error)?.message || err);
        });
      };
      const unsubs = [
        this.observer.onListChange(onDeviceChange),
        this.observer.onDeviceAdd(onDeviceChange),
        this.observer.onDeviceRemove(onDeviceChange),
      ];
      this.observerDispose = () => {
        for (const unsub of unsubs) unsub();
        this.observer?.close();
        this.observer = null;
        this.observerDispose = null;
      };
    } catch (err) {
      debug('USB trackDevices failed: %s', (err as Error)?.message || err);
    }
  }

  public async addTracker(listener: (devices: ManagedDeviceInfo[]) => void, port = 5037): Promise<() => void> {
    this.trackerPort = port;
    this.trackerListeners.add(listener);
    await this.ensureObserver(port);

    return () => {
      this.trackerListeners.delete(listener);
      this.scheduleIdleCheck();
      if (this.trackerListeners.size === 0 && this.observerDispose) {
        this.observerDispose();
      }
    };
  }

  private notifyTrackers(): void {
    if (this.trackerListeners.size === 0) return;
    const list = Array.from(this.devices.values());
    for (const cb of this.trackerListeners) {
      cb(list);
    }
  }

  /**
   * Connects to an ADB over TCP daemon at `host:port` using `@yume-chan/adb`.
   */
  public async connectTcp(host: string, port: number): Promise<'connected' | 'already'> {
    const serial = `${host}:${port}`;
    const existing = this.devices.get(serial);
    if (existing && existing.adb && existing.state === 'device') {
      return 'already';
    }

    const { adb: adbMod } = await this.getModules();
    const credentialManager = await this.getCredentialManager();

    const entry = await connectTcpDevice({
      host,
      port,
      adbMod,
      credentialManager,
      transportId: String(this.nextTransportId++),
      onDisconnected: (adbInstance) => {
        if (this.devices.get(serial)?.adb === adbInstance) {
          this.devices.delete(serial);
          this.notifyTrackers();
        }
      },
    });

    this.devices.set(serial, entry);
    this.notifyTrackers();
    return 'connected';
  }

  private async closeAdbInstance(adb: AdbLike): Promise<void> {
    await this.removeReverseTunnels(adb);
    try {
      await adb.close();
    } catch {
      // ignore
    }
  }

  private async closeDeviceAdb(entry: ManagedDeviceInfo): Promise<void> {
    const adb = entry.adb;
    entry.adb = undefined;
    entry.connectingPromise = undefined;
    if (adb) {
      await this.closeAdbInstance(adb);
    }
    try {
      await entry.cleanup?.();
    } catch {
      // ignore
    }
  }

  public async disconnectTcp(host: string, port: number): Promise<boolean> {
    const serial = `${host}:${port}`;
    const entry = this.devices.get(serial);
    if (!entry) {
      return false;
    }
    this.devices.delete(serial);
    await this.closeDeviceAdb(entry);
    this.notifyTrackers();
    return true;
  }

  public async attachDevice(serial: string, port = 5037, stopNativeAdbServerOnUsbBusy = false): Promise<void> {
    const entry = await this.getDeviceInfo(serial, port);
    entry.detached = false;
    await this.ensureUsbConnected(entry, port, true, stopNativeAdbServerOnUsbBusy);
  }

  public async detachDevice(serial: string, port = 5037): Promise<void> {
    const entry = await this.getDeviceInfo(serial, port);
    entry.detached = true;
    entry.state = 'offline';
    await this.closeDeviceAdb(entry);
    this.notifyTrackers();
  }

  public async addForward(serial: string, local: string, remote: string, adbPort = 5037, stopNativeAdbServerOnUsbBusy = false): Promise<void> {
    await this.getDeviceInfo(serial, adbPort);
    await this.forwardManager.addForward(serial, local, remote, () => this.getDeviceAdb(serial, adbPort, stopNativeAdbServerOnUsbBusy));
  }

  public async killForward(serial: string, local: string): Promise<void> {
    await this.forwardManager.killForward(serial, local);
  }

  public listForwards(serial?: string): Array<{ serial: string; local: string; remote: string }> {
    return this.forwardManager.listForwards(serial);
  }

  private clearIdleTimer(): void {
    if (this.idleTimer) {
      clearTimeout(this.idleTimer);
      this.idleTimer = null;
    }
  }

  private isBusy(): boolean {
    return (
      this.activeSockets.size > 0 ||
      this.forwardManager.size > 0 ||
      this.trackerListeners.size > 0 ||
      this.reverseTunnels.size > 0
    );
  }

  public registerSocket(socket: YaWebAdbSocket): void {
    this.activeSockets.add(socket);
    this.clearIdleTimer();
  }

  public unregisterSocket(socket: YaWebAdbSocket): void {
    this.activeSockets.delete(socket);
    this.scheduleIdleCheck();
  }

  public markReverseTunnelAdded(adb: AdbLike, remote: string, local: string): void {
    let tunnels = this.reverseTunnels.get(adb);
    if (!tunnels) {
      tunnels = new Map();
      this.reverseTunnels.set(adb, tunnels);
    }
    tunnels.set(remote, local);
    this.clearIdleTimer();
  }

  public async removeReverseTunnels(adb: AdbLike, remote?: string): Promise<void> {
    const tunnels = this.reverseTunnels.get(adb);
    if (!tunnels) return;
    const locals = remote === undefined ? [...tunnels.values()] : [tunnels.get(remote)];
    if (remote === undefined) tunnels.clear();
    else tunnels.delete(remote);
    if (tunnels.size === 0) this.reverseTunnels.delete(adb);
    for (const local of new Set(locals)) {
      if (local && ![...tunnels.values()].includes(local)) {
        try { await adb.transport.removeReverseTunnel(local); } catch { /* already removed */ }
      }
    }
    this.scheduleIdleCheck();
  }

  private scheduleIdleCheck(): void {
    this.clearIdleTimer();
    if (!this.isBusy()) {
      this.idleTimer = setTimeout(() => {
        this.idleTimer = null;
        void this.closeIdleUsbDevices();
      }, 100);
      this.idleTimer.unref?.();
    }
  }

  private async closeIdleUsbDevices(): Promise<void> {
    if (this.isBusy()) {
      return;
    }
    for (const entry of this.devices.values()) {
      if (!entry.isTcp && entry.adb) {
        await this.closeDeviceAdb(entry);
      }
    }
  }

  public async killAll(): Promise<void> {
    this.clearIdleTimer();
    this.reverseTunnels.clear();
    this.resetDeviceManager();
    this.forwardManager.closeAll();
    for (const entry of this.devices.values()) {
      await this.closeDeviceAdb(entry);
    }
    this.devices.clear();
  }
}

// Wire reset listener so setYaWebAdbLoader resets the manager instance
onYaWebAdbReset(() => {
  YaWebAdbManager.resetInstance();
});

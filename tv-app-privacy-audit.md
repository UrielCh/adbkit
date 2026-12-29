# Android TV app and privacy inventory

**Device:** TCL Smart TV Pro, Android 11 (SDK 30). **Inventory date:** 16 November 2026. Read-only inspection over authorized ADB. No apps were disabled. The package manager reports Stan disabled; all other packages in this list were not reported disabled for the current user. Google TV Home is the current default home activity, and the TCL keyboard is selected.

**How to read this:** “Optional” means disabling makes that app or feature unavailable; it does not mean risk-free. “Candidate” means a reasonable, reversible candidate to consider, not a guarantee for this exact firmware. “Keep” is conservative. “Unknown” means no app-specific advertising or data flow was verified, not that the app is private. An internet permission is a capability, not evidence of transmission; a missing standalone permission does not rule out a shared UID, another component, or local-network transmission. Ads and data use can depend on country, version, settings, content and subscription. No network traffic, APK internals, consent settings, data recipients or actual behavior were audited.

The privacy column combines specific public service information with conservative descriptions; generic “may” statements are not observed transmissions. TCL and Google describe processing of usage and advertising data, but this does not establish that any particular tracking or ACR is enabled on this TV. See [TCL Europe privacy notice](https://www.tcl.com/eu/en/legal/privacy-notice), [TCL Europe smart TV data information](https://www.tcl.com/eu/en/legal/data-act/user-information-on-tv), [Google TV data help](https://support.google.com/googletv/answer/13427970?hl=en), and [Google TV ads settings](https://support.google.com/googletv/answer/13392198?hl=en). TCL BI and promo descriptions are informed by [this independently maintained model-specific list](https://tidytv.winkle.dev/tv/tcl-beyondtv4-uk/) and [this TCL list](https://cleanyourtv.site/brand/tcl/); these are reports, not guarantees. [France.tv’s listing](https://appsxray.com/app/fr.francetv.pluzz) quotes the developer’s data-safety declaration. [MX Player listing](https://play.google.com/store/apps/details?id=com.mxtech.videoplayer.ad) identifies the app.

## All installed packages

The “Internet” column means the package dump explicitly reports `android.permission.INTERNET: granted=true` in its package section; “not shown” includes shared-UID packages whose effective privileges may differ. System overlays and services are listed too, because they are included in the TV’s installed package inventory.

| Package | Purpose | Ads / data evidence | Internet | Disable advice |
|---|---|---|---|---|
| `android` | Core Android framework | Unknown | Not shown | Keep |
| `android.autoinstalls.config.google.gtvpai` | Google TV initial app installation configuration | Unknown | Not shown | Keep |
| `au.com.stan.and` | Stan streaming service | Service data practices unknown | Granted | Already disabled |
| `com.actidash.tv` | ActiDash TV; precise purpose not verified | Unknown | Granted | Optional: app unavailable |
| `com.alphainventor.filemanager` | File Manager file browser | Unknown | Granted | Optional: lose app |
| `com.amazon.amazonvideo.livingroom` | Amazon Prime Video | Account and playback data sent to service; ads depend on plan/content | Granted | Optional: service unavailable |
| `com.android.backupconfirm` | Android backup confirmation UI | Unknown | Not shown | Keep |
| `com.android.bluetooth` | Android Bluetooth service | Unknown | Not shown | Keep: Bluetooth remotes and devices |
| `com.android.camera2` | Android camera app | Unknown | Granted | Optional only if no camera features used |
| `com.android.captiveportallogin` | Wi-Fi captive portal sign-in | Unknown | Granted | Keep |
| `com.android.certinstaller` | Certificate installer | Unknown | Not shown | Keep |
| `com.android.companiondevicemanager` | Companion device pairing service | Unknown | Not shown | Keep |
| `com.android.cts.ctsshim` | Android compatibility-test shim | Unknown | Not shown | Keep |
| `com.android.cts.priv.ctsshim` | Android compatibility-test shim | Unknown | Not shown | Keep |
| `com.android.dreams.basic` | Android basic screen saver | Unknown | Not shown | Optional: basic screen saver unavailable |
| `com.android.dynsystem` | Dynamic system installation service | Unknown | Not shown | Keep |
| `com.android.externalstorage` | Android storage document provider | Unknown | Not shown | Keep |
| `com.android.hotspot2.osulogin` | Hotspot 2.0 network sign-in | Unknown | Granted | Keep |
| `com.android.htmlviewer` | System HTML viewer | Unknown | Not shown | Keep |
| `com.android.inputdevices` | Input device support | Unknown | Not shown | Keep: input dependency |
| `com.android.keychain` | Android credential/certificate storage | Unknown | Not shown | Keep |
| `com.android.localtransport` | Android local backup transport | Unknown | Not shown | Keep |
| `com.android.location.fused` | Android fused location service | May provide location to permitted apps; no transmission established | Not shown | Keep: location dependency |
| `com.android.messaging` | Android messaging component | Unknown | Granted | Keep: dependency uncertain |
| `com.android.networkstack.inprocess` | Core network stack | Unknown | Not shown | Keep |
| `com.android.networkstack.permissionconfig` | Network permissions configuration | Unknown | Not shown | Keep |
| `com.android.networkstack.tethering.inprocess` | Android tethering/network component | Unknown | Not shown | Keep |
| `com.android.pacprocessor` | Proxy auto-configuration processor | Unknown | Granted | Keep: network dependency |
| `com.android.printspooler` | Android printing service | Unknown | Not shown | Keep unless sure printing is unused |
| `com.android.providers.calendar` | Android calendar data provider | Unknown | Not shown | Keep |
| `com.android.providers.contacts` | Android contacts/account data provider | Unknown | Not shown | Keep: account dependency |
| `com.android.providers.downloads` | Android downloads service | Unknown | Not shown | Keep |
| `com.android.providers.media` | Legacy media database provider | Unknown | Not shown | Keep |
| `com.android.providers.media.module` | Android media storage provider | Unknown | Not shown | Keep |
| `com.android.providers.settings` | Android settings database | Unknown | Not shown | Keep |
| `com.android.providers.tv` | TV channels and program database | Unknown | Not shown | Keep: live TV dependency |
| `com.android.providers.userdictionary` | Keyboard user dictionary | Unknown | Not shown | Keep: keyboard dependency |
| `com.android.proxyhandler` | Android proxy handling | Unknown | Granted | Keep |
| `com.android.se` | Android secure element service | Unknown | Not shown | Keep |
| `com.android.settings.intelligence` | Settings search/suggestions service | Unknown | Not shown | Keep |
| `com.android.sharedstoragebackup` | Android shared-storage backup component | Unknown | Not shown | Keep |
| `com.android.shell` | ADB shell system package | Unknown | Not shown | Keep: ADB dependency |
| `com.android.soundpicker` | System sound picker | Unknown | Not shown | Keep |
| `com.android.statementservice` | Android app-link verification service | Unknown | Granted | Keep |
| `com.android.systemui` | Android system interface | Unknown | Not shown | Keep: system dependency |
| `com.android.tethering.overlay` | Tethering resource overlay | Unknown | Not shown | Keep |
| `com.android.tethering.overlay.gsi` | Generic tethering resource overlay | Unknown | Not shown | Keep |
| `com.android.tv.settings` | Android TV settings | Unknown | Not shown | Keep |
| `com.android.tv.settings.google.resoverlay` | Google TV settings resource overlay | Unknown | Not shown | Keep |
| `com.android.tv.settings.vendor.resoverlay` | Vendor TV settings resource overlay | Unknown | Not shown | Keep |
| `com.android.vending` | Google Play Store | Google account and service data practices | Granted | Keep: app installs and updates |
| `com.android.vpndialogs` | Android VPN permission dialogs | Unknown | Not shown | Keep |
| `com.android.wallpaperbackup` | Android wallpaper backup service | Unknown | Not shown | Keep |
| `com.android.wifi.resources` | Wi-Fi system resources | Unknown | Not shown | Keep |
| `com.canal.android.canal` | CANAL+ streaming service | Account and playback data may be processed; ads depend on content | Granted | Optional: service unavailable |
| `com.cxinventor.file.explorer` | Cx File Explorer file browser | Unknown | Granted | Optional: lose file browser |
| `com.futo.fcast.receiver.playstore` | FCast receiver for casting | Receives casts on local network; external data practices unknown | Granted | Optional: FCast stops |
| `com.google.android.apps.mediashell` | Chromecast built-in receiver | Communicates to provide casting | Granted | Optional: casting stops |
| `com.google.android.apps.nbu.smartconnect.tv` | Google phone-to-TV setup/connection service | Unknown | Granted | Optional: phone setup/connect features may stop |
| `com.google.android.apps.tv.dreamx` | Google TV ambient mode/screensaver | Content/account features may communicate; unverified | Granted | Optional: ambient mode affected |
| `com.google.android.apps.tv.launcherx` | Google TV Home, active launcher | Recommendations and promotions; Google TV data practices | Granted | Keep: current home screen |
| `com.google.android.ext.services` | Android system services module | Unknown | Granted | Keep |
| `com.google.android.ext.shared` | Google shared system library | Unknown | Not shown | Keep |
| `com.google.android.feedback` | Google feedback and bug-report component | May send reports when submitted | Granted | Optional: feedback reporting affected |
| `com.google.android.gms` | Google Play services | Google service and diagnostic data subject to settings | Not shown | Keep: Google apps and other services depend on it |
| `com.google.android.gsf` | Google services framework | Google service data practices | Not shown | Keep: Google services dependency |
| `com.google.android.inputmethod.latin` | Google Gboard keyboard | Keyboard data practices not verified | Granted | Optional only while TCL keyboard remains active |
| `com.google.android.katniss` | Google Assistant and voice search | Voice requests sent to Google when used | Granted | Optional: voice search stops |
| `com.google.android.marvin.talkback` | TalkBack screen reader | Unknown | Not shown | Optional only if no accessibility use |
| `com.google.android.modulemetadata` | System module metadata | Unknown | Not shown | Keep |
| `com.google.android.onetimeinitializer` | Google first-run initialization | Unknown | Not shown | Keep: reset/setup dependency |
| `com.google.android.overlay.modules.ext.services` | Extended services resource overlay | Unknown | Not shown | Keep |
| `com.google.android.overlay.modules.modulemetadata.forframework` | Module metadata resource overlay | Unknown | Not shown | Keep |
| `com.google.android.overlay.modules.permissioncontroller` | Permission controller resource overlay | Unknown | Not shown | Keep |
| `com.google.android.overlay.modules.permissioncontroller.forframework` | Framework permission resource overlay | Unknown | Not shown | Keep |
| `com.google.android.packageinstaller` | Android package installer | Unknown | Not shown | Keep: installs and updates |
| `com.google.android.partnersetup` | Google partner setup | Unknown | Granted | Keep: setup dependency |
| `com.google.android.permissioncontroller` | Android permission manager | Unknown | Not shown | Keep |
| `com.google.android.play.games` | Google Play Games | Google account/game activity if used | Granted | Optional: Play Games features unavailable |
| `com.google.android.sss.authbridge` | Google authentication bridge | Google authentication data | Not shown | Keep: sign-in dependency |
| `com.google.android.syncadapters.calendar` | Google Calendar sync adapter | Syncs calendar data if configured | Not shown | Optional if calendar sync unused |
| `com.google.android.tts` | Google text-to-speech | Unknown | Granted | Optional only if speech/accessibility unused |
| `com.google.android.tungsten.setupwraith` | Google TV setup wizard | Unknown | Granted | Keep: reset/setup dependency |
| `com.google.android.tv.assistant` | Google TV Assistant/indicator system service | Unknown | Not shown | Keep: vendor/voice dependency |
| `com.google.android.tv.frameworkpackagestubs` | Google TV framework package stubs | Unknown | Not shown | Keep |
| `com.google.android.tv.remote.service` | Google TV remote service | Local remote connection; other practices unverified | Granted | Optional: phone remote may stop |
| `com.google.android.videos` | Google TV/Play Movies video service | Google account and playback data when used | Granted | Optional: Google video purchases/service affected |
| `com.google.android.webview` | Google Android WebView renderer | Pages and apps may contact websites | Granted | Keep: apps may depend on it |
| `com.google.android.youtube.tv` | YouTube TV app | Google receives service usage; ads depend on plan | Granted | Optional: YouTube app unavailable |
| `com.google.android.youtube.tvmusic` | YouTube Music | Google receives service usage; ads depend on plan | Not shown | Optional: service unavailable |
| `com.liskovsoft.smarttubetv.beta` | SmartTube beta third-party YouTube client | Contacts YouTube for playback; ad-blocking client, no traffic audit | Granted | Optional: lose beta app |
| `com.mxtech.videoplayer.ad` | MX Player free video player | Ad-supported app; data practices not independently tested | Not shown | Optional: lose player |
| `com.netflix.ninja` | Netflix | Account and viewing data sent to Netflix; ads depend on plan | Granted | Optional: service unavailable |
| `com.seleuco.mame4droid` | MAME4droid arcade emulator | Ads/data practices not verified | Granted | Optional: lose emulator |
| `com.spocky.projengmenu` | Projectivy Launcher alternative home screen | Unknown | Granted | Optional: lose launcher; current HOME is Google TV |
| `com.tcl.android.webview` | TCL WebView renderer | Pages and apps may contact websites | Granted | Keep: apps may depend on it |
| `com.tcl.assistant` | TCL integration for Google Assistant | Voice integration; transmission not verified | Not shown | Optional: TCL voice controls may stop |
| `com.tcl.autopair` | TCL automatic remote pairing | Unknown | Not shown | Keep: remote dependency |
| `com.tcl.bi` | TCL business intelligence/analytics service | Analytics role reported; INTERNET and READ_LOGS granted on this TV, no traffic audit | Granted | Candidate: diagnostics or analytics may be affected |
| `com.tcl.browser` | TCL BrowseHere browser | Sites visited receive connection data; app practices unknown | Granted | Optional: lose browser |
| `com.tcl.channelplus` | TCL Live streaming channels | TCL describes ads and device/viewing data for its streaming services | Granted | Optional: TCL Live unavailable |
| `com.tcl.dashboard` | TCL Home dashboard for connected devices | Connected-device/account data may be involved; not verified | Granted | Optional: TCL Home dashboard unavailable |
| `com.tcl.esticker` | Retail demo and information sticker | Unknown | Not shown | Candidate: retail demo unavailable |
| `com.tcl.factory.view` | TCL factory/service settings | Unknown | Not shown | Keep: TV dependency uncertain |
| `com.tcl.gallery` | TCL photo gallery | Unknown | Not shown | Optional: lose gallery |
| `com.tcl.gamebar` | TCL game settings overlay | Unknown | Not shown | Optional: game bar unavailable |
| `com.tcl.guard` | TCL device maintenance/guard | Unknown | Not shown | Keep: dependency uncertain |
| `com.tcl.hearaid` | TCL hearing assistance | Unknown | Granted | Optional if unused: hearing feature stops |
| `com.tcl.initsetup` | TCL first-run setup | Unknown | Not shown | Keep: reset/setup dependency |
| `com.tcl.inputmethod.international` | TCL on-screen keyboard, currently selected | Unknown | Granted | Keep: active keyboard |
| `com.tcl.keyhelp` | TCL remote-key support | Unknown | Not shown | Keep: remote dependency possible |
| `com.tcl.logkit` | TCL diagnostic logging component | Diagnostic function; no transmission verified | Not shown | Keep: diagnostic/dependency uncertain |
| `com.tcl.magiconnectfree` | TCL MagiConnect phone remote/casting service | Communicates to support phone remote/casting; other practices unknown | Granted | Optional: MagiConnect functions stop |
| `com.tcl.messagebox` | TCL message and promotion service, likely | Promotional role reported; transmission not verified | Not shown | Cautious candidate: TCL notifications may stop |
| `com.tcl.micmanager` | TCL microphone management | No audio transmission verified | Not shown | Keep: voice/hardware dependency uncertain |
| `com.tcl.miracast` | Miracast screen mirroring receiver | Unknown | Not shown | Optional: Miracast stops |
| `com.tcl.ocean.instructions` | TCL instructions/help | Unknown | Granted | Optional: lose help |
| `com.tcl.overseasappshow` | TCL app promotion/display service, likely | Promotional role reported; exact data behavior unknown | Not shown | Cautious candidate: system UID; dependencies uncertain |
| `com.tcl.partnercustomizer` | TCL partner customization and promotional integration | Promotional role reported; exact data behavior unknown | Not shown | Keep: remote/home dependencies possible |
| `com.tcl.providers.config` | TCL configuration data provider | Unknown | Not shown | Keep: vendor dependency |
| `com.tcl.settings` | TCL system settings | Unknown | Not shown | Keep |
| `com.tcl.smartalexa` | TCL Alexa integration | Voice assistant service may process commands when used | Granted | Optional: Alexa control stops |
| `com.tcl.suspension` | TCL quick panel overlay | Unknown | Not shown | Keep: controls may depend on it |
| `com.tcl.system.server` | TCL system server support | Unknown | Not shown | Keep: core vendor service |
| `com.tcl.t_solo` | TCL T-Solo feature; exact role uncertain | Unknown | Not shown | Keep: dependency uncertain |
| `com.tcl.tcl_bt_rcu_service` | TCL Bluetooth remote service | Unknown | Not shown | Keep: remote dependency |
| `com.tcl.tclchannel.overlay` | TCL channel UI resource overlay | Unknown | Not shown | Keep: dependency uncertain |
| `com.tcl.ttvs` | TCL TV service core; exact functions uncertain | Data practices unknown; do not assume it is ACR | Not shown | Keep: core vendor dependency |
| `com.tcl.tv` | TCL Live TV interface | Unknown | Not shown | Keep: broadcast TV dependency |
| `com.tcl.tv.tclhome_passive` | TCL Home promotional integration | Promotional role reported; exact data behavior unknown | Granted | Candidate if TCL Home not used; integration may change |
| `com.tcl.tvinput` | TV input and tuner integration | Unknown | Not shown | Keep: TV input dependency |
| `com.tcl.ui_mediaCenter` | TCL local media player | Unknown | Not shown | Optional: lose TCL USB/media player |
| `com.tcl.useragreement` | TCL terms and privacy consent UI | Unknown | Granted | Keep: privacy/setup dependency |
| `com.tcl.usercenter` | TCL account service | Account information may be processed; exact behavior unverified | Granted | Optional if no TCL account features; setup effects possible |
| `com.tcl.versionUpdateApp` | TCL firmware updater | Communicates for updates | Not shown | Keep: security and system updates |
| `com.tcl.waterfall.overseas` | TCL Channel streaming and content feed | Ad-supported service; TCL documents advertising and data use | Granted | Optional: TCL Channel unavailable |
| `com.tvos` | TCL/TV OS framework resources | Unknown | Not shown | Keep |
| `fr.francetv.pluzz` | france.tv live and replay | Developer declares personal data and app activity shared; ads may appear | Granted | Optional: service unavailable |
| `fr.francetv.zouzous` | France TV children’s content app | Service data and ad practices not verified | Granted | Optional: service unavailable |
| `fr.m6.m6replay` | M6+ live and replay | Streaming service may process account and viewing data; ads may appear | Granted | Optional: service unavailable |
| `fr.tf1.mytf1` | TF1+ live and replay | Streaming service may process account and viewing data; ads may appear | Granted | Optional: service unavailable |
| `mark.via.gp` | Via web browser | Sites visited receive connection data; app practices unknown | Granted | Optional: lose browser |
| `net.oqee.androidtv.store` | OQEE by Free TV service | Service can receive account and playback data; ads depend on content | Granted | Optional: service unavailable |
| `org.chromium.webview_shell` | Chromium WebView shell/browser component | Unknown | Granted | Keep: dependency uncertain |
| `org.courville.nova` | Nova video player and library | May contact metadata services; app practices unknown | Not shown | Optional: lose player |
| `org.jellyfin.androidtv` | Jellyfin media server client | Contacts your configured server; server receives account/playback requests | Granted | Optional: lose client |
| `org.smarttube.stable` | SmartTube stable third-party YouTube client | Requests YouTube content; ad-blocking client, no traffic audit | Granted | Optional: lose app |
| `org.videolan.vlc` | VLC local/network media player | Network sources contacted when used; other data practices not verified | Granted | Optional: lose player |
| `tv.wuaki.apptv` | Rakuten TV streaming service | Account and playback data may be processed; ads depend on content | Granted | Optional: service unavailable |

## Reversibility

For a package you intentionally choose, `adb shell pm disable-user --user 0 PACKAGE` usually disables it for the primary user; `adb shell pm enable PACKAGE` re-enables it. Do one at a time and test the relevant features, home screen, remote and restart. Package state can vary by user or firmware, and a system update can change behavior. Keep the system updater, active launcher, keyboard, TV input, remote services, Play services and core Android components enabled. Never copy a bulk debloat list without reviewing it. Disconnect ADB and turn off network/USB debugging after you finish.

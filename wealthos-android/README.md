# WealthOS — Android

App: **WealthOS** · Package: `com.appsstores.wealthos` · Version: **0.2.0** (versionCode 1)
Wraps the live site https://wealthos-harz3.vercel.app

## The APK (built here)

- [WealthOS.apk](WealthOS.apk) — 16,950 bytes (0.016 MB), SHA-256:
  `12fa0d39b57bf74aa4e5e299b52d78ccb87f396ce0af705f43472af0570c9a50`
- Also at [webview/WealthOS.apk](webview/WealthOS.apk)
- Verified with `apksigner verify` and `aapt2 dump badging`:
  package `com.appsstores.wealthos`, versionName `0.2.0`,
  minSdk 23 (Android 6.0+), targetSdk 35, permissions INTERNET +
  ACCESS_NETWORK_STATE, launchable activity
  `com.appsstores.wealthos.MainActivity`, icon included.
- Signed with a **debug key** (self-signed, "CN=Android Debug").
  Android will warn on install ("unknown developer / not from Play Store");
  users tap "Install anyway". This is **not** a Play Store release.
- Needs internet: the app loads the live Vercel site. Finance data is
  stored in the WebView's local storage on the device, same as the
  browser version — each phone keeps its own data.
- **Not tested on a real Android phone** — no device/emulator was
  available here. Verified structurally only (signature, manifest,
  dex, resources).

## How it was built (this VM)

`webview/` contains a minimal native WebView shell (no Capacitor,
no Gradle): `AndroidManifest.xml`, `src/.../MainActivity.java`,
`res/` (launcher icon), `build-webview-apk.sh`.
Build steps (all offline, no network): aapt2 compile/link, javac,
d8, zipalign, apksigner. Rebuild with:
`bash webview/build-webview-apk.sh` (needs JDK 17 at /opt/jdk17 and
the Android SDK at ~/android-sdk, both installed during this build).

## The Capacitor project (also here, not built)

`capacitor.config.json`, `package.json`, `android/` — a Capacitor 7
project (`com.appsstores.wealthos`, 0.2.0) with
`server.url = https://wealthos-harz3.vercel.app`.
On a normal machine with Android Studio, build it with:
`npx cap sync android && cd android && ./gradlew assembleDebug`.

## Why the Capacitor/Gradle build could not run here

This VM blocks direct TCP from Java processes (sandbox permission
`other_tcp` = Deny). Verified: a Java client connecting to a local
Python server on 127.0.0.1 receives
"muse: Other TCP connections is turned off for this assistant. To allow
it, ask the user to open Muse settings -> Permissions -> Direct network
protocols and switch other_tcp from Deny to Ask", while a Python client
to the same server works. Gradle needs loopback TCP to talk to its
daemon, so it fails with
`MessageIOException: Could not read message ... Unexpected type tag 109`
('m' = first byte of that guardrail message).
Workarounds used here: Gradle distribution downloaded with curl and
placed in the wrapper dists dir; SDK packages (platform-tools,
build-tools 35.0.0, platform android-35) downloaded with curl and
unzipped manually; the final APK was built with the offline
aapt2/javac/d8 toolchain instead of Gradle.
If `other_tcp` is switched to Ask, the Gradle build should work:
`bash build-apk.sh`.

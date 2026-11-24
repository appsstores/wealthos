#!/bin/bash
# Build WealthOS.aab (Android App Bundle) WITHOUT Gradle.
# Why: this sandbox blocks direct TCP from Java processes, so Gradle
# cannot talk to its daemon over the loopback socket. Every step here
# (aapt2, javac, d8, bundletool, zipalign, apksigner, keytool) works
# offline and needs no network access at all.
#
# Output: WealthOS.aab — release-signed with the upload key in
# release.keystore (see keystore.properties). This is the file Google
# Play wants for a new app; a debug-signed APK is rejected.
# Also requires: targetSdk 36 and versionCode 2 (see AndroidManifest.xml).
set -e
if [ -d /opt/jdk17 ]; then export JAVA_HOME=/opt/jdk17; else export JAVA_HOME=/usr/lib/jvm/java-17-openjdk-amd64; fi
export PATH=$JAVA_HOME/bin:$PATH
export TMPDIR=/home/hatch/tmp
SDK=/home/hatch/android-sdk
BT=$SDK/build-tools/35.0.0
ANDROID_JAR=$SDK/platforms/android-35/android.jar
BUNDLETOOL=/tmp/bundletool.jar
ROOT=/home/hatch/workspace/wealthos-android/webview
cd "$ROOT"
rm -rf out classes dex aab
mkdir -p out classes dex aab

echo "== 1. compile resources =="
"$BT/aapt2" compile --dir res -o out/compiled.zip

echo "== 2. link resources + manifest =="
# --proto-format: bundles need resources + manifest in Protobuf format;
# the plain APK build uses the binary format instead.
"$BT/aapt2" link --proto-format -o out/app.unaligned.apk \
  --manifest AndroidManifest.xml \
  -I "$ANDROID_JAR" \
  -R out/compiled.zip \
  --auto-add-overlay

echo "== 3. compile Java =="
"$JAVA_HOME/bin/javac" -J-Djava.io.tmpdir=/home/hatch/tmp \
  -encoding UTF-8 --release 11 -cp "$ANDROID_JAR" -d classes \
  src/com/appsstores/wealthos/MainActivity.java

echo "== 4. dex =="
"$BT/d8" --lib "$ANDROID_JAR" --output dex classes/com/appsstores/wealthos/*.class

echo "== 5. pack base module =="
python3 - <<'EOF'
import zipfile, shutil
# Take the linked APK's manifest + compiled resources, and the dex,
# and re-pack them as the bundle's base module. bundletool wants the
# --modules zip to contain one .zip per module, and inside the module
# the manifest lives at manifest/AndroidManifest.xml.
with zipfile.ZipFile('out/app.unaligned.apk', 'r') as apk:
    names = apk.namelist()
    with zipfile.ZipFile('aab/base.zip', 'w', zipfile.ZIP_DEFLATED) as mod:
        for n in names:
            if n.startswith('META-INF/'):
                continue
            if n == 'classes.dex':
                continue
            dest = ('manifest/AndroidManifest.xml'
                    if n == 'AndroidManifest.xml' else n)
            mod.writestr(dest, apk.read(n))
        mod.write('dex/classes.dex', 'dex/classes.dex')
print("base.zip packed")
EOF

echo "== 6. build bundle =="
echo '{}' > aab/BundleConfig.json
"$JAVA_HOME/bin/java" -jar "$BUNDLETOOL" build-bundle \
  --modules=aab/base.zip \
  --output=aab/WealthOS.aab \
  --config=aab/BundleConfig.json

echo "== 7. sign with release (upload) key =="
STORE_PASS=$(grep '^storePassword=' keystore.properties | cut -d= -f2)
# --min-sdk-version: an AAB has no AndroidManifest.xml at its root,
# so apksigner cannot infer it (our manifest says minSdk 23).
"$BT/apksigner" sign --ks release.keystore --ks-pass "pass:$STORE_PASS" \
  --key-pass "pass:$STORE_PASS" --min-sdk-version 23 \
  --out WealthOS.aab aab/WealthOS.aab

echo "== 8. verify =="
# apksigner verify only understands APKs (it looks for
# AndroidManifest.xml at the zip root), so for the bundle use
# bundletool validate + jarsigner, which checks the JAR signature.
"$JAVA_HOME/bin/jarsigner" -verify WealthOS.aab
"$JAVA_HOME/bin/java" -jar "$BUNDLETOOL" validate --bundle=WealthOS.aab
# End-to-end proof: generate the installable APKs from the bundle and
# check the resulting manifest (targetSdk 36, version 1.0.0, code 2).
STORE_PASS=$(grep '^storePassword=' keystore.properties | cut -d= -f2)
"$JAVA_HOME/bin/java" -jar "$BUNDLETOOL" build-apks \
  --bundle=WealthOS.aab --output=aab/test.apks --mode=universal \
  --ks=release.keystore --ks-pass "pass:$STORE_PASS" \
  --ks-key-alias=wealthos-upload --key-pass "pass:$STORE_PASS"
python3 - <<'EOF'
import zipfile
with zipfile.ZipFile('aab/test.apks', 'r') as z:
    print('apks:', z.namelist())
    z.extract('universal.apk', 'aab')
EOF
"$BT/aapt2" dump badging aab/universal.apk | head -12
unzip -p aab/universal.apk classes.dex > /tmp/aab.dex
strings /tmp/aab.dex | grep -i "onShowFileChooser\|BiometricPrompt\|wealthos-harz3" | head -5
ls -la WealthOS.aab
echo "AAB_DONE"

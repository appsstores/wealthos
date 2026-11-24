#!/bin/bash
# Build WealthOS.apk WITHOUT Gradle.
# Why: this sandbox blocks direct TCP from Java processes, so Gradle
# cannot talk to its daemon over the loopback socket. Every step here
# (aapt2, javac, d8, zipalign, apksigner, keytool) works offline and
# needs no network access at all.
set -e
if [ -d /opt/jdk17 ]; then export JAVA_HOME=/opt/jdk17; else export JAVA_HOME=/usr/lib/jvm/java-17-openjdk-amd64; fi
export PATH=$JAVA_HOME/bin:$PATH
export TMPDIR=/home/hatch/tmp
SDK=/home/hatch/android-sdk
BT=$SDK/build-tools/35.0.0
ANDROID_JAR=$SDK/platforms/android-35/android.jar
ROOT=/home/hatch/workspace/wealthos-android/webview
cd "$ROOT"
rm -rf out classes dex
mkdir -p out classes dex

echo "== 1. compile resources =="
"$BT/aapt2" compile --dir res -o out/compiled.zip

echo "== 2. link resources + manifest =="
"$BT/aapt2" link -o out/app.unaligned.apk \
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

echo "== 5. add classes.dex =="
python3 - <<'EOF'
import zipfile, shutil
src = 'out/app.unaligned.apk'
tmp = 'out/app.withdex.apk'
shutil.copyfile(src, tmp)
with zipfile.ZipFile(tmp, 'a', zipfile.ZIP_DEFLATED) as z:
    z.write('dex/classes.dex', 'classes.dex')
print("dex added")
EOF

echo "== 6. debug keystore (if missing) =="
if [ ! -f debug.keystore ]; then
  "$JAVA_HOME/bin/keytool" -J-Djava.io.tmpdir=/home/hatch/tmp \
    -genkeypair -keystore debug.keystore -alias androiddebugkey \
    -keyalg RSA -keysize 2048 -validity 10000 \
    -storepass android -keypass android \
    -dname "CN=Android Debug,O=Android,C=US" -noprompt
fi

echo "== 7. zipalign + sign =="
"$BT/zipalign" -f 4 out/app.withdex.apk out/app.aligned.apk
"$BT/apksigner" sign --ks debug.keystore --ks-pass pass:android \
  --key-pass pass:android --out WealthOS.apk out/app.aligned.apk

echo "== 8. verify =="
"$BT/apksigner" verify --print-certs WealthOS.apk
"$BT/aapt2" dump badging WealthOS.apk | head -20
ls -la WealthOS.apk
echo "BUILD_DONE"

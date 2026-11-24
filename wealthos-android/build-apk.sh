#!/bin/bash
# Build WealthOS debug APK (Capacitor wrapper around the live Vercel site)
# Proxy credentials are read from the environment, never printed.
set -e
export JAVA_HOME=/opt/jdk17
export ANDROID_HOME=/home/hatch/android-sdk
export ANDROID_SDK_ROOT=/home/hatch/android-sdk
export TMPDIR=/home/hatch/tmp
export GRADLE_USER_HOME=/home/hatch/.gradle

# Extract proxy user/password from the environment proxy URL
PROXY_AUTH=$(python3 -c "from urllib.parse import urlparse; u=urlparse(__import__('os').environ['https_proxy']); print(f'{u.username}:{u.password}')")
export GRADLE_OPTS="-Dhttps.proxyHost=hatch-egress-proxy -Dhttps.proxyPort=3128 -Dhttps.proxyUser=${PROXY_AUTH%%:*} -Dhttps.proxyPassword=${PROXY_AUTH#*:} -Dhttp.proxyHost=hatch-egress-proxy -Dhttp.proxyPort=3128 -Dhttp.proxyUser=${PROXY_AUTH%%:*} -Dhttp.proxyPassword=${PROXY_AUTH#*:} -Djavax.net.ssl.trustStore=/home/hatch/.gradle/egress-truststore.jks -Djavax.net.ssl.trustStorePassword=changeit -Djava.io.tmpdir=/home/hatch/tmp"

cd /home/hatch/workspace/wealthos-android/android
./gradlew assembleDebug --no-daemon --stacktrace
echo "BUILD_DONE"
ls -la app/build/outputs/apk/debug/

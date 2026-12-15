#!/usr/bin/env bash
# Same auto-increment as build-aab.sh, but builds a release .apk (for
# sideloading/testing on a real device) instead of a Play Store .aab.
#
#   ./scripts/build-apk.sh
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
GRADLE_FILE="$ROOT/android/app/build.gradle"

CURRENT_CODE=$(grep -oE 'versionCode [0-9]+' "$GRADLE_FILE" | grep -oE '[0-9]+')
CURRENT_NAME=$(grep -oE 'versionName "[0-9]+\.[0-9]+"' "$GRADLE_FILE" | grep -oE '[0-9]+\.[0-9]+')

NEW_CODE=$((CURRENT_CODE + 1))
MAJOR=$(echo "$CURRENT_NAME" | cut -d. -f1)
MINOR=$(echo "$CURRENT_NAME" | cut -d. -f2)
NEW_MINOR=$((MINOR + 1))
NEW_NAME="${MAJOR}.${NEW_MINOR}"

echo "==> Version: ${CURRENT_NAME} (code ${CURRENT_CODE}) -> ${NEW_NAME} (code ${NEW_CODE})"

# -i.bak (not -i '') is the portable form across BSD sed (macOS) and
# GNU sed (Linux/CI) — see build-aab.sh for why -i '' silently breaks
# on GNU sed.
sed -i.bak "s/versionCode ${CURRENT_CODE}/versionCode ${NEW_CODE}/" "$GRADLE_FILE" && rm -f "$GRADLE_FILE.bak"
sed -i.bak "s/versionName \"${CURRENT_NAME}\"/versionName \"${NEW_NAME}\"/" "$GRADLE_FILE" && rm -f "$GRADLE_FILE.bak"

APP_VERSION_FILE="$ROOT/src/config/appVersion.ts"
sed -i.bak "s/ANDROID_VERSION_CODE = ${CURRENT_CODE};/ANDROID_VERSION_CODE = ${NEW_CODE};/" "$APP_VERSION_FILE" && rm -f "$APP_VERSION_FILE.bak"

echo "==> Building release APK"
cd "$ROOT/android"
./gradlew assembleRelease

APK_DIR="$ROOT/android/app/build/outputs/apk/release"
APKS=$(find "$APK_DIR" -name "*.apk" 2>/dev/null)

if [ -z "$APKS" ]; then
  echo "Build finished but no .apk was found under $APK_DIR — check the Gradle output above." >&2
  exit 1
fi

echo ""
echo "=================================================================="
echo " Built (version ${NEW_NAME}, code ${NEW_CODE}):"
echo "$APKS" | sed 's/^/   /'
echo ""
echo " Don't forget, if this build is going out publicly:"
echo "   1. Copy the signed APK to KalanabhaWebsite/public/downloads/kalanabha.apk"
echo "   2. Regenerate its checksum: shasum -a 256 kalanabha.apk > kalanabha.apk.sha256"
echo "   3. Update app_latest_version_code (and app_apk_sha256) to ${NEW_CODE} in"
echo "      the admin panel's Business Settings — /app/version-check reads from"
echo "      there, not from this build."
echo "=================================================================="

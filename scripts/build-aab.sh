#!/usr/bin/env bash
# Bumps versionCode (and the patch segment of versionName), then builds a
# real release .aab for the Play Store — signed with the release key in
# ~/.gradle/gradle.properties (see android/app/build.gradle), never the
# debug key.
#
#   ./scripts/build-aab.sh
#
# Safe to run every time you want a new build: versionCode must strictly
# increase for Play Store to accept an upload, so this does that
# automatically instead of relying on someone remembering to bump it.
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

# -i.bak (not -i '') is the portable form: BSD sed (macOS) and GNU sed
# (Linux, e.g. GitHub Actions runners) parse `-i ''` differently — GNU
# sed takes the next arg as the file to edit instead of an empty backup
# suffix, which silently breaks this on CI. -i.bak works identically on
# both, so we just delete the .bak afterward.
sed -i.bak "s/versionCode ${CURRENT_CODE}/versionCode ${NEW_CODE}/" "$GRADLE_FILE" && rm -f "$GRADLE_FILE.bak"
sed -i.bak "s/versionName \"${CURRENT_NAME}\"/versionName \"${NEW_NAME}\"/" "$GRADLE_FILE" && rm -f "$GRADLE_FILE.bak"

APP_VERSION_FILE="$ROOT/src/config/appVersion.ts"
sed -i.bak "s/ANDROID_VERSION_CODE = ${CURRENT_CODE};/ANDROID_VERSION_CODE = ${NEW_CODE};/" "$APP_VERSION_FILE" && rm -f "$APP_VERSION_FILE.bak"

echo "==> Building release AAB"
cd "$ROOT/android"
./gradlew bundleRelease

AAB_PATH="$ROOT/android/app/build/outputs/bundle/release/app-release.aab"

if [ ! -f "$AAB_PATH" ]; then
  echo "Build finished but $AAB_PATH wasn't produced — check the Gradle output above." >&2
  exit 1
fi

echo ""
echo "=================================================================="
echo " Built: ${AAB_PATH}"
echo " Version: ${NEW_NAME} (code ${NEW_CODE})"
echo "=================================================================="

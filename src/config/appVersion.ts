// Mirrors android/app/build.gradle's versionCode exactly — kept in sync
// automatically by scripts/build-aab.sh and scripts/build-apk.sh (both
// sed-update this file alongside build.gradle on every build, so this
// can never silently drift out of sync with what's actually installed).
// Used by GET /app/version-check to tell a stale/unsupported build apart
// from a current one. Not read from build.gradle at runtime because
// there's no existing native bridge in this app for it (the "app
// version" shown in Settings is package.json's semver string, a
// different, cosmetic-only number) — adding one (react-native-device-info)
// is a real native dependency this fix doesn't need just for one integer.
export const ANDROID_VERSION_CODE = 15;

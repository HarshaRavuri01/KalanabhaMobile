# Add project specific ProGuard rules here.
# By default, the flags in this file are appended to flags specified
# in /usr/local/Cellar/android-sdk/24.3.3/tools/proguard/proguard-android.txt
# You can edit the include path and order by changing the proguardFiles
# directive in build.gradle.
#
# For more details, see
#   http://developer.android.com/guide/developing/tools/proguard.html

# Add any project specific keep options here:

# PDFBox-Android (react-native-html-to-pdf's dependency) references an
# optional JPEG2000 decoder class that's never actually bundled or used —
# this app never decodes JP2 images, only generates PDFs from HTML.
-dontwarn com.gemalto.jp2.JP2Decoder

# react-native-razorpay — its checkout WebView talks to native code through a
# @JavascriptInterface bridge, which R8 can strip since nothing in Java calls
# those methods directly (only the WebView's JS does), silently breaking
# payment callbacks in a minified build with no error at build time.
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}
-keep class com.razorpay.** { *; }
-dontwarn com.razorpay.**

# Firebase Firestore deserializes documents into POJOs by field name via
# reflection — keep any of our own model classes it reads/writes, plus
# Firebase's own classes.
-keepattributes Signature
-keepattributes *Annotation*
-keep class com.google.firebase.** { *; }
-dontwarn com.google.firebase.**

# Sentry's native/NDK integration and event-serialization classes are reached
# reflectively; the SDK ships its own consumer rules but this keeps event
# capture working even if that merge is ever skipped.
-keep class io.sentry.** { *; }
-dontwarn io.sentry.**

# MapLibre's native renderer binds Java fields/methods from native (JNI) code
# by name — R8 can't see that binding and will rename/strip them otherwise.
-keep class org.maplibre.** { *; }
-dontwarn org.maplibre.**

# react-native-mmkv / react-native-nitro-modules bind native JNI methods to
# Java by exact signature — any renaming breaks the native<->Java link.
-keep class com.tencent.mmkv.** { *; }
-keep class com.margelo.nitro.** { *; }
-dontwarn com.margelo.nitro.**

# React Native / Hermes / the new-architecture bridge's own native-facing
# classes (TurboModules, JSI bindings) are invoked from C++ by name.
-keep class com.facebook.react.** { *; }
-keep class com.facebook.hermes.** { *; }
-keep class com.facebook.jni.** { *; }
-dontwarn com.facebook.react.**

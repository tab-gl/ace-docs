---
title: "Android"
description: "Integrate Ace ID authentication into Android applications."
---

# Android

The Android SDK provides Kotlin APIs and Java-compatible entry points for native applications.

Add the published artifact after confirming the release is available in Maven Central:

```kotlin
dependencies {
    implementation("cc.ace-base:ace-id-android:0.2.4")
}
```

Configure the SDK with your issuer, public client ID, and registered redirect URI. Use the authentication state flow to update the application UI as the session changes.

The SDK includes network policy controls and optional biometric session unlock through AndroidX Biometric. Biometric unlock is a local convenience and does not replace server-side authorization.

**Detailed guide:** [ANDROID.md](https://github.com/aceyash-dev/ace-id-sdk/blob/main/ACE-DOCS/ANDROID.md).

---
title: "Ace ID SDK for Flutter"
description: "Add Ace ID sign-in to a Flutter app on Android and iOS: install ace_id_flutter, sign a user in with the system browser, keep the session, and configure both platforms."
---

# Ace ID SDK for Flutter

`ace_id_flutter` signs users in with Ace ID on Android and iOS. It opens the system
browser, stores the session in the Keychain or the Android Keystore, and exposes the
session as a listenable state. The OpenID Connect work is done by
[`ace_id`](/projects/ace-id-sdk-dart), which it depends on.

| | |
| --- | --- |
| **Package** | `ace_id_flutter` on [pub.dev](https://pub.dev/packages/ace_id_flutter) |
| **Version** | `0.2.7` |
| **Requires** | Flutter 3.22+, Android minSdk 24 / compileSdk 36, iOS 12+ |
| **Platforms** | Android and iOS (not web, not desktop) |
| **Source** | [`flutter/`](https://github.com/tab-gl/aid-sdk/tree/main/flutter) |
| **Issuer** | `https://identity.ace-base.cc` |

The user signs in through `ASWebAuthenticationSession` on iOS and a Custom Tab on Android.
The SDK never uses an embedded WebView: there the app could read the password, and the
browser's existing sign-in would not be available (RFC 8252, section 8.12).

## Before you start

1. Create an application in the [AIDC console](https://console.ace-base.cc) and copy its
   **client id**. A mobile app is a **public** client; no secret is used.
2. Add a redirect URI with a reverse-domain scheme, in the form
   `com.example.app:/callback`. Use your own app's identifier in place of `com.example.app`.
3. Add that scheme to the Android manifest and the iOS `Info.plist`, as shown below.

## Install

```yaml
dependencies:
  ace_id_flutter: ^0.2.7
```

## Sign a user in

Create one instance for the lifetime of the app and restore the session when it starts:

```dart
import 'package:ace_id_flutter/ace_id_flutter.dart';

final aceId = AceIdFlutter(const AidConfig(
  issuer: 'https://identity.ace-base.cc',
  clientId: 'your-public-client-id',
  redirectUri: 'com.example.app:/callback',
));

await aceId.restoreSession();
```

Then sign in from a button, and read the session from `aceId.state`:

```dart
Future<void> onSignInPressed() async {
  try {
    await aceId.signIn();
  } on AidSignInCancelledError {
    // The user closed the browser.
  } on AidError catch (error) {
    showMessage(error.message);
  }
}

ValueListenableBuilder(
  valueListenable: aceId.state,
  builder: (context, state, _) => state.session == null
      ? const SignInButton()
      : Text(state.session!.user.email ?? state.session!.user.sub),
);
```

## Call your API

`withAccessToken` gives your callback a token that is refreshed when needed:

```dart
final profile = await aceId.withAccessToken((token) => api.profile(token));
```

## Sign out

```dart
await aceId.signOut();
```

This clears the stored session, revokes the refresh token when the provider supports it,
and returns the provider's logout page. The browser keeps its own session until that page
is opened.

## Android setup

Add the internet permission above `<application>` in
`android/app/src/main/AndroidManifest.xml`:

```xml
<uses-permission android:name="android.permission.INTERNET" />
```

Make `MainActivity` single-task, turn off Flutter's own deep-link handling, and register
the redirect scheme:

```xml
<activity
    android:name=".MainActivity"
    android:launchMode="singleTask">
    <meta-data
        android:name="flutter_deeplinking_enabled"
        android:value="false" />
    <intent-filter>
        <action android:name="android.intent.action.VIEW" />
        <category android:name="android.intent.category.DEFAULT" />
        <category android:name="android.intent.category.BROWSABLE" />
        <data android:scheme="com.example.app" />
    </intent-filter>
</activity>
```

Also set `android:allowBackup="false"` on `<application>`, because the key that encrypts
the tokens is not part of a backup.

Three things that catch people out:

- Do not add the `CallbackActivity` that `flutter_web_auth_2` documents. This package does
  not use it, and it would keep the callback from the SDK.
- With `singleTask`, opening the app from its launcher icon during a sign-in closes the
  browser page and `signIn()` reports a cancellation. The user has to come back through
  the recent-apps list.
- Android needs Android Gradle Plugin 8.9.1 and Gradle 8.11.1 or newer. A project created
  with an older Flutter has to raise them.

## iOS setup

Add the redirect scheme to `CFBundleURLTypes` in `ios/Runner/Info.plist`. No other setup is
needed for a custom scheme; an `https` redirect needs iOS 17.4 or newer and an Associated
Domains entry.

## If the app is closed during a sign-in

The pending sign-in, with its PKCE verifier, is kept in secure storage. On Android the
callback is a link, so `restoreSession()` completes the sign-in when the app starts again.
On iOS the browser page closes with the app, so the user has to sign in again.
`hasPendingAuthorization()` tells you whether a sign-in is unfinished and
`cancelPendingAuthorization()` forgets it.

## Security

- PKCE `S256`, with `state`, `nonce` and ID-token verification from the Dart SDK.
- `http` redirect URIs are rejected; a callback link is accepted only when it matches the
  redirect URI and belongs to the pending sign-in.
- Tokens are stored in the Android Keystore and the iOS Keychain through
  `flutter_secure_storage`.
- Asymmetric-only ID-token verification (`RS*`, `PS*`, `ES*`, `EdDSA`); `none` and `HS*`
  are rejected.

## Related

- [Ace ID SDK overview](/projects/ace-id-sdk) · [Dart](/projects/ace-id-sdk-dart) · [Android](/projects/ace-id-sdk-android) · [iOS](/projects/ace-id-sdk-ios)
- [Errors and troubleshooting](/projects/ace-id-sdk-errors)
- [`flutter/README.md`](https://github.com/tab-gl/aid-sdk/blob/main/flutter/README.md)

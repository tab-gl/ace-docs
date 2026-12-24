---
title: "Ace ID SDK for Flutter"
description: "Sign users in with Ace ID from a Flutter app on Android and iOS using ace_id_flutter: system browser session, secure token storage and observable session state."
---

# Ace ID SDK for Flutter

The Flutter SDK is the `ace_id_flutter` package. It signs users in with Ace ID on Android
and iOS through the system browser, and adds secure storage and observable session state to
the [`ace_id`](/projects/ace-id-sdk-dart) Dart SDK, which does the OpenID Connect work.

- **Package:** `ace_id_flutter` (pub.dev), on top of `ace_id`
- **Source:** [`flutter/`](https://github.com/tab-gl/aid-sdk/tree/main/flutter) in `tab-gl/aid-sdk`
- **Version:** `0.2.7`
- **Platforms:** Android (minSdk 24, compileSdk 36) and iOS 12+ (iOS 17.4+ for an `https` redirect). Not web, not desktop.
- **Identity provider:** [identity.ace-base.cc](https://identity.ace-base.cc)

The user signs in through `ASWebAuthenticationSession` on iOS and a Custom Tab on Android.
The SDK never uses an embedded WebView: there the application could read the password, and
the browser's existing sign-in would not be available (RFC 8252, section 8.12).

## Install

```yaml
dependencies:
  ace_id_flutter: ^0.2.7
```

| Dependency | Purpose |
| --- | --- |
| `ace_id` | OpenID Connect client |
| `flutter_web_auth_2` | system browser session on iOS |
| `app_links` | receives the callback on Android |
| `flutter_secure_storage` | Keychain and Android Keystore |

## Usage

```dart
import 'package:ace_id_flutter/ace_id_flutter.dart';

final aceId = AceIdFlutter(const AidConfig(
  issuer: 'https://identity.ace-base.cc',
  clientId: 'your-public-client-id',
  redirectUri: 'com.example.app:/callback',
));
```

Create one instance for the lifetime of the application and restore the session when it
starts:

```dart
await aceId.restoreSession();
```

Sign in, and read the session from the listenable state:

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

Call an API with a token that is refreshed when needed:

```dart
final profile = await aceId.withAccessToken((token) => api.profile(token));
```

`signOut()` clears the stored session, revokes the refresh token when the provider supports
it, and returns the logout page of the provider. The browser keeps its own session until
that page is opened. `aceId.client` is the underlying `AidClient` for everything else.

## Platform setup

Register a redirect URI with a reverse-domain scheme in the form
`com.example.app:/callback` for a **public** client.

### Android

Add the internet permission above `<application>` in
`android/app/src/main/AndroidManifest.xml`:

```xml
<uses-permission android:name="android.permission.INTERNET" />
```

Then make `MainActivity` single-task and disable Flutter's own deep-link handling so the
callback reaches the SDK:

```xml
<activity
    android:name=".MainActivity"
    android:launchMode="singleTask">
    <meta-data
        android:name="flutter_deeplinking_enabled"
        android:value="false" />
    <!-- intent-filter with the reverse-domain scheme and /callback path -->
</activity>
```

Android needs Android Gradle Plugin 8.9.1 and Gradle 8.11.1 or newer; a project created with
an older Flutter has to raise them.

### iOS

Add the scheme to the `CFBundleURLTypes` entry in `ios/Runner/Info.plist`.

## Security

- Authorization Code with PKCE `S256`; the browser session is the system browser, never an embedded WebView.
- Tokens are stored in the Android Keystore and the iOS Keychain through `flutter_secure_storage`.
- Asymmetric-only ID-token verification (`RS*`, `PS*`, `ES*`, `EdDSA`); `none` and `HS*` are rejected.
- Redacted errors and logs.

## Related resources

- [Ace ID SDK overview](/projects/ace-id-sdk)
- [Dart](/projects/ace-id-sdk-dart), [Android](/projects/ace-id-sdk-android), [iOS](/projects/ace-id-sdk-ios)
- [Errors and troubleshooting](/projects/ace-id-sdk-errors)
- [`flutter/README.md`](https://github.com/tab-gl/aid-sdk/blob/main/flutter/README.md)

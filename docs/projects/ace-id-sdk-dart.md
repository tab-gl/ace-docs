---
title: "Ace ID SDK for Dart"
description: "Add Ace ID sign-in to a Dart app: install the ace_id package, sign a user in with PKCE, call your API with the session, and use the confidential server client."
---

# Ace ID SDK for Dart

The `ace_id` package signs users in with Ace ID from Dart. It runs on Dart 3.4 or
newer, anywhere `dart:io` exists: servers, command-line tools, desktop apps, Android and
iOS. For Flutter, use [`ace_id_flutter`](/projects/ace-id-sdk-flutter), which adds the
system browser and secure storage on top of this package.

| | |
| --- | --- |
| **Package** | `ace_id` on [pub.dev](https://pub.dev/packages/ace_id) |
| **Version** | `0.2.7` |
| **Requires** | Dart 3.4+ (not web) |
| **Source** | [`dart/`](https://github.com/tab-gl/aid-sdk/tree/main/dart) |
| **Issuer** | `https://identity.ace-base.cc` |

## Before you start

1. Create an application in the [AIDC console](https://console.ace-base.cc) and copy its
   **client id**. A CLI, desktop app or native app is a **public** client; no secret is used.
2. Add the redirect URI the app will listen on. A loopback address such as
   `http://127.0.0.1:8080/callback` is the usual choice for a CLI or desktop app. It must
   match exactly, including the path.
3. Put the client id and that URI in the configuration below.

## Install

```bash
dart pub add ace_id
```

## Sign a user in

```dart
import 'package:ace_id/ace_id.dart';

final client = AidClient(AidConfig(
  issuer: 'https://identity.ace-base.cc',
  clientId: 'your-public-client-id',
  redirectUri: 'http://127.0.0.1:8080/callback',
  storage: FileStorage('/home/me/.config/myapp/ace-id.json'),
));

// 1. Send the user to Ace ID.
final request = await client.createAuthorizationRequest(
  const AidAuthorizationOptions(returnTo: '/dashboard'),
);
print('Open in a browser: ${request.authorizationUrl}');

// 2. When the browser returns to your redirect URI, hand the whole URL back.
final result = await client.handleCallback(callbackUrl);
print('Signed in as ${result.user.sub}');
```

`handleCallback` checks `state` and `nonce`, exchanges the code, verifies the ID token
against the issuer's keys, and stores the session in `storage`. You never handle tokens
yourself.

## Call your API

`authorizedRequest` attaches the access token, but only to origins you list, and refreshes
it when needed:

```dart
final response = await client.authorizedRequest(
  'GET',
  'https://api.example.com/me',
  allowedOrigins: ['https://api.example.com'],
);
```

To get a bare token for a client you already have, use `getValidAccessToken()`. It
refreshes an expiring token, and concurrent calls share one refresh — so keep one
`AidClient` per signed-in user.

## Keep the user signed in

Call `recoverSession()` when the app starts. It restores the stored session and refreshes
it if it is close to expiry:

```dart
final session = await client.recoverSession();
```

## Sign out

```dart
await client.signOut();
```

This clears the stored session and revokes the refresh token when the provider supports it.

## Confidential server client

Use `AidServerClient` when the code exchange happens on a server that can keep a secret.
Never put a client secret in a desktop or mobile app.

```dart
final server = AidServerClient(AidServerConfig(
  issuer: 'https://identity.ace-base.cc',
  clientId: 'your-confidential-client-id',
  clientSecret: Platform.environment['AID_CLIENT_SECRET']!,
));

final url = await server.authorizationUrl(
  redirectUri: redirectUri,
  state: state,
  nonce: nonce,
  codeChallenge: createCodeChallenge(verifier),
);

final tokens = await server.exchangeCode(
  code: code,
  redirectUri: redirectUri,
  codeVerifier: verifier,
);
```

Keep `state`, `nonce` and the verifier in the user's own session. `createCodeVerifier()`,
`createCodeChallenge()` and `randomString()` are exported for that.

## Which redirect URIs are accepted

`redirectUri` must be HTTPS, HTTP on a loopback host, or a reverse-domain scheme of a
native app in the form `com.example.app:/callback` (RFC 8252). Other custom schemes, such
as `myapp:/callback` or `com.example.app://callback`, are rejected.

## Security

- PKCE `S256` only, with strict callback URL validation and constant-time `state` and `nonce` checks.
- Asymmetric-only ID-token verification (`RS*`, `PS*`, `ES*`, `EdDSA`); `none` and `HS*` are rejected.
- `PS*` signatures must use a salt as long as the hash.
- Single-flight token refresh and profile fetching; errors and logs are redacted.

## Related

- [Ace ID SDK overview](/projects/ace-id-sdk) · [Flutter](/projects/ace-id-sdk-flutter) · [PHP](/projects/ace-id-sdk-php)
- [Errors and troubleshooting](/projects/ace-id-sdk-errors)
- [`dart/README.md`](https://github.com/tab-gl/aid-sdk/blob/main/dart/README.md)

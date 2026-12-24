---
title: "Ace ID SDK for Dart"
description: "Sign users in with Ace ID from Dart 3.4+ using the ace_id package: OpenID Connect Authorization Code with PKCE, public and confidential clients."
---

# Ace ID SDK for Dart

The Dart SDK is the `ace_id` package. It authenticates users with Ace ID through OpenID
Connect Authorization Code with PKCE (`S256`), needs Dart 3.4 or newer, and runs wherever
`dart:io` exists: servers, command-line tools, desktop, Android and iOS. It does not
support the web; browser applications use the TypeScript SDK.

- **Package:** `ace_id` (pub.dev)
- **Source:** [`dart/`](https://github.com/tab-gl/aid-sdk/tree/main/dart) in `tab-gl/aid-sdk`
- **Version:** `0.2.7`
- **Identity provider:** [identity.ace-base.cc](https://identity.ace-base.cc)
- **Flutter:** use [`ace_id_flutter`](/projects/ace-id-sdk-flutter), which adds the system browser and secure storage

## Install

```bash
dart pub add ace_id
```

Two pure Dart packages do the cryptography: `pointycastle` (MIT) verifies `RS*`, `PS*`
and `ES*` signatures, and `cryptography` (Apache-2.0) verifies `EdDSA` and encrypts sealed
payloads.

## Public client

Use a public client for a CLI, a desktop app, or a native app that opens a browser.

```dart
import 'package:ace_id/ace_id.dart';

final client = AidClient(AidConfig(
  issuer: 'https://identity.ace-base.cc',
  clientId: 'your-public-client-id',
  redirectUri: 'http://127.0.0.1:8080/callback',
  storage: FileStorage('/home/me/.config/myapp/ace-id.json'),
));

final request = await client.createAuthorizationRequest(
  const AidAuthorizationOptions(maxAge: 300, returnTo: '/dashboard'),
);
// Open request.authorizationUrl in the browser, then pass back the URL it returns to:
final result = await client.handleCallback(callbackUrl);
print(result.user.sub);

// Attaches the token only to an allowed origin, and retries once on 401:
final response = await client.authorizedRequest(
  'GET',
  'https://api.example.com/me',
  allowedOrigins: ['https://api.example.com'],
);
```

Call `recoverSession()` at startup to restore a stored session, and `getValidAccessToken()`
whenever you need a token: it refreshes an expiring one, and concurrent calls share one
refresh. Keep one client per user session, because that sharing works inside one instance.

### Redirect URIs

`redirectUri` is HTTPS, HTTP on a loopback host, or a reverse-domain scheme of a native app
in the form `com.example.app:/callback` (RFC 8252). Other custom schemes, such as
`myapp:/callback` or `com.example.app://callback`, are rejected.

## Confidential server client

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

## Security

- PKCE `S256` only, with strict callback URL validation and constant-time `state` and `nonce` checks.
- Asymmetric-only JWKS and ID-token verification (`RS*`, `PS*`, `ES*`, `EdDSA`); `none` and `HS*` are rejected.
- `PS*` signatures must use a salt as long as the hash.
- Single-flight token refresh and UserInfo fetching.
- Redacted errors and logs.

## Related resources

- [Ace ID SDK overview](/projects/ace-id-sdk)
- [Flutter](/projects/ace-id-sdk-flutter), [PHP](/projects/ace-id-sdk-php), [Go](/projects/ace-id-sdk-go), [Rust](/projects/ace-id-sdk-rust)
- [Errors and troubleshooting](/projects/ace-id-sdk-errors)
- [`dart/README.md`](https://github.com/tab-gl/aid-sdk/blob/main/dart/README.md)

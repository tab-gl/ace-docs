---
title: "Ace ID SDK for PHP"
description: "Add Ace ID sign-in to a PHP 8.2+ app: install tab-gl/ace-id, sign a user in from a web backend, store the session per user, and use the confidential server client."
---

# Ace ID SDK for PHP

`tab-gl/ace-id` signs users in with Ace ID from PHP 8.2 or newer. It has a public client
for a web backend that runs the browser flow, and a confidential server client for a
backend that holds a client secret.

| | |
| --- | --- |
| **Package** | `tab-gl/ace-id` on [Packagist](https://packagist.org/packages/tab-gl/ace-id) |
| **Version** | `0.2.7` |
| **Requires** | PHP 8.2+, `ext-curl`, `ext-json`, `ext-openssl` |
| **Source** | [`php/`](https://github.com/tab-gl/aid-sdk/tree/main/php) |
| **Issuer** | `https://identity.ace-base.cc` |

## Before you start

1. Create an application in the [AIDC console](https://console.ace-base.cc) and copy its
   **client id**.
2. Add the redirect URI the callback will arrive on, for example
   `https://app.example.com/auth/callback`. It must match exactly, including the path.
3. For a local test, `http://127.0.0.1:8080/callback` is accepted as a loopback address.

## Install

```bash
composer require tab-gl/ace-id
```

The one Composer dependency is `phpseclib/phpseclib`, which verifies ID-token signatures.
Installing `ext-gmp` and `ext-sodium` is optional and makes verification faster.

## Sign a user in

```php
use AceId\AidClient;
use AceId\Storage\FileStorage;
use AceId\Types\AidAuthorizationOptions;
use AceId\Types\AidConfig;

$client = new AidClient(new AidConfig(
    issuer: 'https://identity.ace-base.cc',
    clientId: 'your-public-client-id',
    redirectUri: 'https://app.example.com/auth/callback',
    storage: new FileStorage(getenv('HOME') . '/.config/myapp/ace-id.json'),
));

// 1. Redirect the user to Ace ID.
$request = $client->createAuthorizationRequest(
    new AidAuthorizationOptions(returnTo: '/dashboard'),
);
header('Location: ' . $request->authorizationUrl);

// 2. On the callback route, hand the callback URL back to the client.
$result = $client->handleCallback($callbackUrl);
echo $result->user->sub;
```

`handleCallback` checks `state` and `nonce`, exchanges the code, verifies the ID token, and
stores the session. A complete program is in
[`examples/php-cli/login.php`](https://github.com/tab-gl/aid-sdk/blob/main/examples/php-cli/login.php).

## Call your API

`authorizedRequest` attaches the access token, but only to origins you list, and refreshes
it when needed:

```php
$response = $client->authorizedRequest(
    'GET',
    'https://api.example.com/me',
    allowedOrigins: ['https://api.example.com'],
);
```

## Choose a storage for a web app

The default `MemoryStorage` ends with the process. In a web app the callback is a separate
request, so pass a storage that persists **and belongs to one user**, for example one
backed by `$_SESSION`.

A `FileStorage` file holds a single session and must never be shared between users. If one
user can cause parallel requests, implement `LockingStorageInterface` (as `FileStorage`
does) so they share one token refresh instead of replaying a rotated refresh token.

## Confidential server client

```php
use AceId\AidServerClient;
use AceId\Pkce;
use AceId\Session;
use AceId\Types\AidServerConfig;

$server = new AidServerClient(new AidServerConfig(
    issuer: 'https://identity.ace-base.cc',
    clientId: 'your-confidential-client-id',
    clientSecret: getenv('AID_CLIENT_SECRET'),
));

$_SESSION['oidc'] = [
    'state' => Pkce::randomString(),
    'nonce' => Pkce::randomString(),
    'verifier' => Pkce::createCodeVerifier(),
];
header('Location: ' . $server->authorizationUrl(
    $redirectUri,
    $_SESSION['oidc']['state'],
    $_SESSION['oidc']['nonce'],
    Pkce::createCodeChallenge($_SESSION['oidc']['verifier']),
));

// In the callback, after checking the state with hash_equals():
$tokens = $server->exchangeCode($code, $redirectUri, $pending['verifier']);
$user = $server->verifyIdToken($tokens->idToken, $pending['nonce']);
$cookie = Session::sealPayload($sessionSecret, ['sub' => $user->sub]);
```

`Session::sealPayload()` uses the same AES-256-GCM envelope as the other Ace ID SDKs, so
services in different languages can read each other's cookies when they share the secret.

## Errors

Every failure is an `AceId\Errors\AidError` with `code()`, `category()`, `recovery()` and
`isRetryable()`. Messages have tokens, codes and credentials removed. See
[Errors and troubleshooting](/projects/ace-id-sdk-errors) for the shared codes.

## Security

- PKCE `S256` only, with a 43–128 character verifier from `random_bytes()`.
- Asymmetric-only ID-token verification (`RS256/384/512`, `PS256/384/512`, `ES256/384/512`, `EdDSA`); `none` and `HS*` are always rejected.
- `PS*` signatures must use a salt as long as the hash, as RFC 7518 requires.
- JWKS caching with a 5-second rotation cooldown.
- Strict callback URL validation: origin, path, duplicate-parameter rejection, constant-time `state` and `nonce` checks.

## Related

- [Ace ID SDK overview](/projects/ace-id-sdk) · [Dart](/projects/ace-id-sdk-dart) · [Python](/projects/ace-id-sdk-python) · [Go](/projects/ace-id-sdk-go) · [Rust](/projects/ace-id-sdk-rust)
- [Errors and troubleshooting](/projects/ace-id-sdk-errors)
- [`php/README.md`](https://github.com/tab-gl/aid-sdk/blob/main/php/README.md)

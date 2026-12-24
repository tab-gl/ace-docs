---
title: "Ace ID SDK for PHP"
description: "Sign users in with Ace ID from PHP 8.2+ using the tab-gl/ace-id package: public and confidential OpenID Connect clients, sealed session cookies and error handling."
---

# Ace ID SDK for PHP

The PHP SDK is the `tab-gl/ace-id` package. It authenticates users with Ace ID through
OpenID Connect Authorization Code with PKCE (`S256`), needs PHP 8.2 or newer, and ships both
a public client for browser-facing backends and a confidential server client.

- **Package:** `tab-gl/ace-id` ([Packagist](https://packagist.org/packages/tab-gl/ace-id))
- **Source:** [`php/`](https://github.com/tab-gl/aid-sdk/tree/main/php) in `tab-gl/aid-sdk`
- **Version:** `0.2.7`
- **Identity provider:** [identity.ace-base.cc](https://identity.ace-base.cc)

## Install

```bash
composer require tab-gl/ace-id
```

The SDK needs `ext-curl`, `ext-json` and `ext-openssl`. Its one Composer dependency is
`phpseclib/phpseclib` (MIT), which verifies ID-token signatures: `openssl_verify()` cannot
verify `PS256/384/512`, and Ed25519 would otherwise need `ext-sodium`. Installing `ext-gmp`
and `ext-sodium` is optional and makes verification faster.

## Public client

```php
use AceId\AidClient;
use AceId\Storage\FileStorage;
use AceId\Types\AidAuthorizationOptions;
use AceId\Types\AidConfig;

$client = new AidClient(new AidConfig(
    issuer: 'https://identity.ace-base.cc',
    clientId: 'your-public-client-id',
    redirectUri: 'http://127.0.0.1:8080/callback',
    storage: new FileStorage(getenv('HOME') . '/.config/myapp/ace-id.json'),
));

$request = $client->createAuthorizationRequest(
    new AidAuthorizationOptions(maxAge: 300, returnTo: '/dashboard'),
);
// Open $request->authorizationUrl, then pass back the URL the browser returns to:
$result = $client->handleCallback($callbackUrl);
echo $result->user->sub;

// Attaches the token only to an allowed origin, and retries once on 401:
$response = $client->authorizedRequest(
    'GET',
    'https://api.example.com/me',
    allowedOrigins: ['https://api.example.com'],
);
```

A complete program is in
[`examples/php-cli/login.php`](https://github.com/tab-gl/aid-sdk/blob/main/examples/php-cli/login.php).

### Storage in web applications

`MemoryStorage` is the default and ends with the process. In a web application the callback
is a separate request, so pass a storage that persists **and belongs to one user**, for
example one backed by `$_SESSION`. A `FileStorage` file holds a single session and must
never be shared between users.

PHP processes share no memory. If one user can cause parallel requests, implement
`LockingStorageInterface` (as `FileStorage` does) so they share one token refresh instead of
replaying a rotated refresh token.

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
`isRetryable()`. Messages have tokens, codes and credentials removed.

## Security

- PKCE `S256` only, with a 43–128 character verifier from `random_bytes()`.
- Asymmetric-only ID-token verification (`RS256/384/512`, `PS256/384/512`, `ES256/384/512`, `EdDSA`); `none` and `HS*` are always rejected.
- `PS*` signatures must use a salt as long as the hash, as RFC 7518 requires.
- JWKS caching with a 5-second rotation cooldown.
- Strict callback URL validation: origin, path, duplicate-parameter rejection, constant-time `state` and `nonce` checks, optional `iss`.

## Related resources

- [Ace ID SDK overview](/projects/ace-id-sdk)
- [Dart](/projects/ace-id-sdk-dart), [Python](/projects/ace-id-sdk-python), [Go](/projects/ace-id-sdk-go), [Rust](/projects/ace-id-sdk-rust)
- [Errors and troubleshooting](/projects/ace-id-sdk-errors)
- [`php/README.md`](https://github.com/tab-gl/aid-sdk/blob/main/php/README.md)

---
title: "Ace ID SDK for Python"
description: "Sign users in with Ace ID from Python 3.10+ using the ace-id package: public clients, confidential server clients, and sealed server sessions."
---

# Ace ID SDK for Python

The Python SDK is the `ace-id` package. It authenticates users with Ace ID through
OpenID Connect Authorization Code with PKCE (`S256`) and needs Python 3.10 or newer.

- **Source:** [`python/`](https://github.com/tab-gl/aid-sdk/tree/main/python) in `tab-gl/aid-sdk`
- **Version:** `0.2.7`
- **Identity provider:** [identity.ace-base.cc](https://identity.ace-base.cc)

## Install

```bash
pip install ace-id
```

The release table in the [SDK repository](https://github.com/tab-gl/aid-sdk) is the source of truth for published versions.

## Public client

Use a public client for a desktop app, a CLI, or a native app that can open a browser. The client stores the session itself and never holds a client secret.

```python
from ace_id import AID, AIDAuthorizationOptions, AIDConfig, FileStorage

client = AID(
    AIDConfig(
        issuer="https://identity.ace-base.cc",
        client_id="your-public-client-id",
        redirect_uri="http://127.0.0.1:8080/callback",
        storage=FileStorage("~/.config/myapp/ace-id.json"),
    )
)

request = client.create_authorization_request(
    AIDAuthorizationOptions(return_to="/dashboard", max_age=300)
)
print("Open in browser:", request.authorization_url)

# After the browser returns to your redirect URI:
result = client.handle_callback(callback_url)
print(result.user.sub, client.introspect_session().health)
print(client.get_id_token_claims())
```

`authorized_request()` attaches the bearer token only to origins you allowlist, and retries once after a `401`:

```python
response = client.authorized_request(
    "GET",
    "https://api.example.com/me",
    allowed_origins=["https://api.example.com"],
)
```

## Confidential server client

Server-side code that can keep a secret exchanges the code itself and verifies the ID token:

```python
from ace_id import AIDServer, AIDServerConfig, open_payload, seal_payload

server = AIDServer(
    AIDServerConfig(
        issuer="https://identity.ace-base.cc",
        client_id="your-confidential-client-id",
        client_secret="your-client-secret",
    )
)

tokens = server.exchange_code(code, redirect_uri, code_verifier=verifier)
user = server.verify_id_token(tokens.id_token, nonce=expected_nonce)
cookie = seal_payload(session_secret, {"sub": user.sub, "access_token": tokens.access_token})
```

`seal_payload()` / `open_payload()` produce AES-256-GCM sealed session payloads, so a cookie can carry the session without the browser being able to read or edit it.

## Security

- PKCE `S256` only, with a 43–128 character verifier from `secrets.token_bytes`.
- Asymmetric-only ID-token verification (`RS256/384/512`, `PS256/384/512`, `ES256/384/512`, `EdDSA`); `none` and `HS*` are always rejected.
- JWKS caching with a five-second rotation cooldown.
- Strict callback validation: origin, path, duplicate parameters, constant-time `state` and `nonce` comparison, optional `iss`.
- Single-flight token refresh and UserInfo fetching, with logout-epoch race protection.
- Redacted structured logging.

Never ship a client secret in a desktop, mobile or browser application. Authentication is not authorization: enforce permissions on your server.

## Related resources

- [Ace ID SDK overview](/projects/ace-id-sdk)
- [Errors and troubleshooting](/projects/ace-id-sdk-errors)
- [Go](/projects/ace-id-sdk-go), [Rust](/projects/ace-id-sdk-rust), [iOS](/projects/ace-id-sdk-ios)

---
title: "Ace ID SDK for Go"
description: "Sign users in with Ace ID from Go 1.22+ using the zero-dependency github.com/tab-gl/aid-sdk/go module."
---

# Ace ID SDK for Go

The Go SDK is `github.com/tab-gl/aid-sdk/go`. It authenticates users with Ace ID through
OpenID Connect Authorization Code with PKCE (`S256`), needs Go 1.22 or newer, and has no
external dependencies: it is built on `crypto/*` and `net/http` alone.

- **Module:** `github.com/tab-gl/aid-sdk/go`
- **Source:** [`go/`](https://github.com/tab-gl/aid-sdk/tree/main/go) in `tab-gl/aid-sdk`
- **Version:** `0.2.7`
- **Identity provider:** [identity.ace-base.cc](https://identity.ace-base.cc)

## Install

```bash
go get github.com/tab-gl/aid-sdk/go@v0.2.7
```

## Public client

Use a public client for a CLI, a desktop app, or a native app that opens a browser.

```go
package main

import (
	"context"
	"fmt"
	"net/http"

	aceid "github.com/tab-gl/aid-sdk/go"
)

func main() {
	ctx := context.Background()
	client, err := aceid.NewClient(aceid.Config{
		Issuer:      "https://identity.ace-base.cc",
		ClientID:    "your-public-client-id",
		RedirectURI: "http://127.0.0.1:8080/callback",
		Storage:     aceid.NewFileStorage("./ace-id-session.json"),
	})
	if err != nil {
		panic(err)
	}
	defer client.Close()

	req, err := client.CreateAuthorizationRequest(ctx, &aceid.AuthorizationOptions{
		ReturnTo: "/dashboard",
	})
	if err != nil {
		panic(err)
	}
	fmt.Println("Open in browser:", req.AuthorizationURL)
}
```

`AuthorizedTransport` attaches bearer tokens only to the origins you list, and refreshes and retries once on `401`:

```go
apiClient := &http.Client{
	Transport: client.AuthorizedTransport(nil, []string{"https://api.example.com"}),
}
```

## Confidential server client

```go
server, err := aceid.NewServerClient(aceid.ServerConfig{
	Issuer:       "https://identity.ace-base.cc",
	ClientID:     "your-confidential-client-id",
	ClientSecret: "your-client-secret",
})
tokens, err := server.ExchangeCode(ctx, code, redirectURI, verifier)
user, err := server.VerifyIDToken(ctx, tokens.IDToken, expectedNonce, true, 60, nil)
cookie, err := aceid.SealPayload(sessionSecret, user, 24*time.Hour)
```

`SealPayload` returns an AES-256-GCM sealed payload, and `NewFileStorage` writes with `0600` permissions and atomic replacement.

## Security

- PKCE `S256` only, strict callback URL validation, constant-time `state` and `nonce` comparison.
- Asymmetric-only JWKS and ID-token verification (`RS256/384/512`, `PS256/384/512`, `ES256/384/512`, `EdDSA`); `none` and `HS*` are rejected.
- Single-flight token refresh and UserInfo fetching with logout-epoch protection.
- Redacted structured logs.

## Related resources

- [Ace ID SDK overview](/projects/ace-id-sdk)
- [Errors and troubleshooting](/projects/ace-id-sdk-errors)
- [Python](/projects/ace-id-sdk-python), [Rust](/projects/ace-id-sdk-rust), [iOS](/projects/ace-id-sdk-ios)

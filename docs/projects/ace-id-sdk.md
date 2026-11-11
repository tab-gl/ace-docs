---
title: "Ace ID SDK"
description: "Developer guide for integrating Ace ID authentication into JavaScript, TypeScript, React, server-side, Android, and iOS applications."
---

# Ace ID SDK

Ace ID SDK is a set of client and server libraries for integrating applications with **Ace ID**. It uses OpenID Connect (OIDC) Authorization Code flow with PKCE to authenticate users.

**Source:** [GitHub repository](https://github.com/aceyash-dev/ace-id-sdk)  
**Identity provider:** [identity.ace-base.cc](https://identity.ace-base.cc)  
**Package:** `ace-id-sdk` on [npm](https://www.npmjs.com/package/ace-id-sdk)

## SDK packages

- **JavaScript / TypeScript:** Browser and Node.js client.
- **React:** Provider and hooks for application authentication state.
- **Server / SSR:** Server-side helpers for trusted runtimes, including sealed session cookies.
- **Android:** Native Kotlin and Java API.
- **iOS:** Swift package source.

## Quick start

Install the JavaScript / TypeScript SDK:

```bash
npm install ace-id-sdk
```

Create a client using your registered issuer, public client ID, and callback URI:

```ts
import { AID } from "ace-id-sdk";

const aid = new AID({
  issuer: "https://identity.ace-base.cc",
  clientId: "your-public-client-id",
  redirectUri: "https://app.example.com/callback"
});

await aid.signIn();

// Call this from the registered callback route.
const session = await aid.handleCallback();
console.log(session.user);
```

Use the registered redirect URI and the exact client configuration issued for your application. Never put a client secret in browser or mobile code.

## Documentation

- [API reference](/projects/ace-id-sdk-api)
- [Android guide](https://github.com/aceyash-dev/ace-id-sdk/blob/main/ACE-DOCS/ANDROID.md)
- [React guide](https://github.com/aceyash-dev/ace-id-sdk/blob/main/ACE-DOCS/REACT.md)
- [Server and SSR guide](https://github.com/aceyash-dev/ace-id-sdk/blob/main/ACE-DOCS/SERVER.md)
- [Errors and troubleshooting](https://github.com/aceyash-dev/ace-id-sdk/blob/main/ACE-DOCS/ERRORS.md)
- [Migration guide for 0.2.4](https://github.com/aceyash-dev/ace-id-sdk/blob/main/ACE-DOCS/MIGRATION-0.2.4.md)

## Security model

The SDK uses Authorization Code with PKCE (S256). Keep confidential credentials and server-side session operations inside trusted server runtimes. Validate permissions and sensitive actions on the server; an authenticated identity alone is not authorization.

## Related resources

- [Ace ID SDK source](https://github.com/aceyash-dev/ace-id-sdk)
- [Ace ID identity provider](https://identity.ace-base.cc)

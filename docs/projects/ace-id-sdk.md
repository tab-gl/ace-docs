---
title: "Ace ID SDK"
description: "Developer documentation for the Ace ID authentication SDKs."
---

# Ace ID SDK

Ace ID SDK is a collection of libraries for integrating applications with **Ace ID** using OpenID Connect (OIDC) Authorization Code flow with PKCE.

- **Source:** [GitHub](https://github.com/aceyash-dev/ace-id-sdk)
- **Identity provider:** [identity.ace-base.cc](https://identity.ace-base.cc)
- **JavaScript package:** [ace-id-sdk on npm](https://www.npmjs.com/package/ace-id-sdk)

## Choose your platform

- [JavaScript / TypeScript](/projects/ace-id-sdk/javascript): browser and Node.js client.
- [React](/projects/ace-id-sdk/react): provider and hooks.
- [Server / SSR](/projects/ace-id-sdk/server): trusted server-side sessions and cookie helpers.
- [Android]( /projects/ace-id-sdk/android): Kotlin and Java integration.
- [Errors and troubleshooting](/projects/ace-id-sdk/errors)
- [Migration guide](/projects/ace-id-sdk/migration)

## Security

The SDK uses Authorization Code with PKCE (S256). Keep confidential credentials and server-side session operations inside trusted server runtimes. Never expose client secrets in browser or mobile bundles. Authentication is not authorization: enforce permissions and sensitive actions on your server.

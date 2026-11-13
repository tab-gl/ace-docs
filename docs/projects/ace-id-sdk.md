---
title: "Ace ID SDK"
description: "Developer guide for the Ace ID SDK: JavaScript/TypeScript, React, server, Android and iOS libraries for OpenID Connect Authorization Code with PKCE."
---

# Ace ID SDK

Ace ID SDK is a collection of libraries for integrating applications with **Ace ID** using OpenID Connect (OIDC) Authorization Code flow with PKCE. It covers browser and Node.js clients, React and server-side adapters, and native Android and iOS SDKs.

**Source:** [tab-gl/aid-sdk](https://github.com/tab-gl/aid-sdk)  
**npm:** [ace-id-sdk](https://www.npmjs.com/package/ace-id-sdk)  
**Maven Central:** [cc.ace-base:ace-id-android](https://central.sonatype.com/artifact/cc.ace-base/ace-id-android)  
**Identity provider:** [identity.ace-base.cc](https://identity.ace-base.cc)  
**API reference:** [Ace ID SDK API](/projects/ace-id-sdk-api)

## Release status

| Platform | Version | Distribution |
| --- | --- | --- |
| JavaScript / TypeScript | `0.2.4` | [npm](https://www.npmjs.com/package/ace-id-sdk) |
| Android | `0.2.4` | [Maven Central](https://central.sonatype.com/artifact/cc.ace-base/ace-id-android) |
| iOS (Swift Package) | `0.2.4` | Source distribution from the GitHub repository |

See the [changelog](/projects/ace-id-sdk-changelog) for what changed in each release and the [migration guide](/projects/ace-id-sdk-migration) before upgrading.

## Choose your platform

- [API reference (JavaScript / TypeScript)](/projects/ace-id-sdk-api): browser and Node.js client.
- [React](/projects/ace-id-sdk-react): provider, hooks and protected routes.
- [Server and SSR](/projects/ace-id-sdk-server): sealed session cookies and auth handlers for trusted runtimes.
- [Android](/projects/ace-id-sdk-android): Kotlin and Java integration.
- [Errors and troubleshooting](/projects/ace-id-sdk-errors)
- [Examples](/projects/ace-id-sdk-examples)

## Install

```bash
npm install ace-id-sdk
```

```kotlin
dependencies {
    implementation("cc.ace-base:ace-id-android:0.2.4")
}
```

For iOS, add `https://github.com/tab-gl/aid-sdk` as a Swift Package dependency and select version `0.2.4`.

## Quick start

```ts
import { AID } from "ace-id-sdk";

const aid = new AID({
  issuer: "https://identity.ace-base.cc",
  clientId: "your-public-client-id",
  redirectUri: "https://app.example.com/callback",
});

await aid.signIn();

// On the registered callback route:
const session = await aid.handleCallback();
console.log(session.user);
```

Register the redirect URI with the identity provider exactly as configured, including its path.

## Security

The SDK uses Authorization Code with PKCE (S256) and validates the authorization transaction. Keep confidential credentials and server-side session operations inside trusted server runtimes, and never expose a client secret in browser or mobile bundles. Step-up parameters are requests to the identity provider, not proof of MFA or a risk decision. Authentication is not authorization: enforce permissions and sensitive actions on your server.

## Related resources

- [Changelog](/projects/ace-id-sdk-changelog)
- [Migration guide](/projects/ace-id-sdk-migration)
- [Examples](/projects/ace-id-sdk-examples)
- [GitHub repository](https://github.com/tab-gl/aid-sdk)
- [Projects overview](/projects)

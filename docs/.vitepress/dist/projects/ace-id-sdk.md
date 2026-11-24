---
title: "Ace ID SDK"
description: "Developer guide for the Ace ID SDK: JavaScript/TypeScript, React, server, Android and iOS libraries for OpenID Connect Authorization Code with PKCE."
---

# Ace ID SDK

Ace ID SDK is a collection of libraries that helps your application sign users in with **Ace ID**. It supports JavaScript and TypeScript, React, server-side applications, Android, and iOS.

Use the SDK that matches your app. The libraries handle the sign-in flow and session work so you can focus on building your product.

**Source:** [tab-gl/aid-sdk](https://github.com/tab-gl/aid-sdk)  
**npm package:** [ace-id-sdk](https://www.npmjs.com/package/ace-id-sdk)  
**Maven Central:** [cc.ace-base:ace-id-android](https://central.sonatype.com/artifact/cc.ace-base/ace-id-android)  
**Identity provider:** [identity.ace-base.cc](https://identity.ace-base.cc)

## Release status

| Platform | Version | Distribution |
| --- | --- | --- |
| JavaScript / TypeScript | `0.2.4` | [npm](https://www.npmjs.com/package/ace-id-sdk) |
| Android | `0.2.4` | [Maven Central](https://central.sonatype.com/artifact/cc.ace-base/ace-id-android) |
| iOS (Swift Package) | `0.2.4` | Source distribution from the GitHub repository |

See the [changelog](/projects/ace-id-sdk-changelog) for release changes and the [migration guide](/projects/ace-id-sdk-migration) before upgrading.

## Choose your platform

- [React](/projects/ace-id-sdk-react): provider, hooks, and protected routes.
- [Server and SSR](/projects/ace-id-sdk-server): session handling for trusted server runtimes.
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

The SDK uses Authorization Code with PKCE (S256) and validates the sign-in transaction. Keep confidential credentials and server-side session operations inside trusted server runtimes. Never expose a client secret in browser or mobile bundles.

Authentication is not authorization. Enforce permissions and sensitive actions on your server.

## Related resources

- [Changelog](/projects/ace-id-sdk-changelog)
- [Migration guide](/projects/ace-id-sdk-migration)
- [Examples](/projects/ace-id-sdk-examples)
- [GitHub repository](https://github.com/tab-gl/aid-sdk)
- [Projects overview](/projects)

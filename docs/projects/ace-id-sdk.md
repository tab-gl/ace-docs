---
title: "Ace ID SDK"
description: "Add Ace ID sign-in to your app: SDKs for JavaScript/TypeScript, React, server, Python, Go, Rust, Dart, Flutter, PHP, Android and iOS using OpenID Connect Authorization Code with PKCE."
---

# Ace ID SDK

Ace ID SDK is a collection of libraries that helps your application sign users in with **Ace ID**. It supports JavaScript and TypeScript, React, server-side applications, Python, Go, Rust, Dart, Flutter, PHP, Android, and iOS.

Use the SDK that matches your app. The libraries handle the sign-in flow and session work so you can focus on building your product.

## Get started

1. **Create an application** in the [AIDC console](https://console.ace-base.cc) and copy its **client id**. Add the redirect URI your app will use — it must match exactly.
2. **Pick your platform** from the list below.
3. **Install the package** and follow its page to the first sign-in.

Every SDK uses Authorization Code with PKCE (`S256`) and the same issuer, `https://identity.ace-base.cc`. A public client (CLI, desktop, mobile, browser) has no secret; a confidential client keeps its secret on your server.

**Source:** [tab-gl/aid-sdk](https://github.com/tab-gl/aid-sdk)  
**npm package:** [ace-id](https://www.npmjs.com/package/ace-id)  
**Maven Central:** [cc.ace-base:ace-id-android](https://central.sonatype.com/artifact/cc.ace-base/ace-id-android)  
**Identity provider:** [identity.ace-base.cc](https://identity.ace-base.cc)

## Release status

| Platform | Version | Distribution |
| --- | --- | --- |
| JavaScript / TypeScript | `0.2.7` | [npm](https://www.npmjs.com/package/ace-id) (`ace-id`) |
| Python 3.10+ | `0.2.7` | [`python/`](https://github.com/tab-gl/aid-sdk/tree/main/python) in the repository (`pip install ace-id`) |
| Go 1.22+ | `0.2.7` | [`go/`](https://github.com/tab-gl/aid-sdk/tree/main/go) (`github.com/tab-gl/aid-sdk/go`) |
| Rust 1.75+ | `0.2.7` | [`rust/`](https://github.com/tab-gl/aid-sdk/tree/main/rust) (crate `ace-id`) |
| Dart 3.4+ | `0.2.7` | [pub.dev](https://pub.dev/packages/ace_id) (`ace_id`) |
| Flutter 3.22+ | `0.2.7` | [pub.dev](https://pub.dev/packages/ace_id_flutter) (`ace_id_flutter`) |
| PHP 8.2+ | `0.2.7` | [Packagist](https://packagist.org/packages/tab-gl/ace-id) (`tab-gl/ace-id`) |
| Android | `0.2.7` | [Maven Central](https://central.sonatype.com/artifact/cc.ace-base/ace-id-android) (`cc.ace-base:ace-id-android`) |
| iOS (Swift Package) | `0.2.7` | Source distribution from the GitHub repository; listed on [Swift Package Index](https://swiftpackageindex.com/tab-gl/aid-sdk) |

The JavaScript package was previously published as `ace-id-sdk`; it is now `ace-id`.

Before upgrading, read the [migration guide](/projects/ace-id-sdk-migration).

## Choose your platform

- [React](/projects/ace-id-sdk-react): provider, hooks, and protected routes.
- [Server and SSR](/projects/ace-id-sdk-server): session handling for trusted server runtimes.
- [Android](/projects/ace-id-sdk-android): Kotlin and Java integration.
- [iOS](/projects/ace-id-sdk-ios): Swift package, sign-in, callback handling and sign-out.
- [Python](/projects/ace-id-sdk-python): `ace-id` for Python 3.10+, including the server client.
- [Go](/projects/ace-id-sdk-go): the zero-dependency Go module.
- [Rust](/projects/ace-id-sdk-rust): the async `ace-id` crate.
- [Dart](/projects/ace-id-sdk-dart): `ace_id` for Dart 3.4+, including the server client.
- [Flutter](/projects/ace-id-sdk-flutter): `ace_id_flutter` for Android and iOS, with the system browser and secure storage.
- [PHP](/projects/ace-id-sdk-php): `tab-gl/ace-id` for PHP 8.2+, including the confidential server client.
- [Errors and troubleshooting](/projects/ace-id-sdk-errors)
- [Examples](/projects/ace-id-sdk-examples)

## Install

```bash
npm install ace-id
```

```bash
dart pub add ace_id          # Flutter: flutter pub add ace_id_flutter
composer require tab-gl/ace-id
```

```kotlin
dependencies {
    implementation("cc.ace-base:ace-id-android:0.2.7")
}
```

For iOS, add `https://github.com/tab-gl/aid-sdk` as a Swift Package dependency and select version `0.2.7`. The `AceID` package targets iOS 15 and newer and depends on AppAuth-iOS; see [Ace ID SDK for iOS](/projects/ace-id-sdk-ios).

## Quick start

```ts
import { AID } from "ace-id";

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

- [Migration guide](/projects/ace-id-sdk-migration)
- [Examples](/projects/ace-id-sdk-examples)
- [GitHub repository](https://github.com/tab-gl/aid-sdk)
- [Projects overview](/projects)

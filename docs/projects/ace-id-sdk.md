---
title: "Ace ID SDK"
description: "Install and configure the Ace ID SDK for JavaScript, TypeScript, Android, and iOS."
---

# Ace ID SDK

The Ace ID SDK handles OpenID Connect sign-in with Authorization Code and PKCE. Your application remains responsible for its own session, access-control rules, and authorization decisions.

**Source:** [aceyash-dev/ace-id-sdk](https://github.com/aceyash-dev/ace-id-sdk)

> **Release status:** `0.2.3` is still a release candidate. It has not been published. Do not rely on the npm package, Swift tag, or Android AAR being available until the release is announced.

## JavaScript and TypeScript

Install after publication:

```bash
npm install ace-id-sdk
```

### Browser sign-in

Register the callback URI with Ace ID, then use the same URI in the client:

```ts
import { AID } from "ace-id-sdk";

const aid = new AID({
  issuer: "https://identity.ace-base.cc",
  clientId: "your-public-client-id",
  redirectUri: "https://app.example.com/callback",
});

await aid.signIn();

// Run on the registered callback route.
const session = await aid.handleCallback();
```

The package exports browser APIs from `ace-id-sdk`, server APIs from `ace-id-sdk/server`, an optional React adapter from `ace-id-sdk/react`, test helpers from `ace-id-sdk/testing`, and diagnostics from `ace-id-sdk/diagnostics`.

Browser storage defaults to `sessionStorage`. In Node.js or tests, pass an explicit storage implementation. Do not put a client secret in browser code or a mobile app.

### Step-up options

Browser authorization supports `prompt`, `loginHint`, `maxAge`, `acrValues`, `uiLocales`, and provider-specific `additionalParameters`. Reserved OAuth parameters cannot be overridden.

These values are requests to the identity provider, not proof that MFA occurred or that a policy was satisfied. When `maxAge` is set, the SDK checks the ID token's `auth_time`. Your server must still authorize sensitive operations.

### AIDC configuration

AIDC can pass project settings to `createAIDFromProjectConfig()`. The SDK consumes the configuration object; it does not read `.aid.json` or load environment files itself.

```json
{
  "issuer": "https://identity.ace-base.cc",
  "app_id": "your-app-id",
  "client_id": "your-client-id",
  "redirect_uri": "https://app.example.com/callback",
  "scopes": ["openid", "profile", "email", "offline_access"],
  "project_type": "web",
  "framework": "Vite",
  "sdk": "ace-id-sdk"
}
```

### Server-side use

Use the server entry point only in a trusted server runtime:

```ts
import { AIDServer } from "ace-id-sdk/server";

const aid = new AIDServer({
  issuer: "https://identity.ace-base.cc",
  clientId: process.env.ACE_ID_CLIENT_ID!,
  clientSecret: process.env.ACE_ID_CLIENT_SECRET!,
});
```

Keep the secret in server-side configuration. The SDK exchanges protocol tokens; your application must create and protect its own session. See the [framework and SSR guide](/projects/ace-id-sdk-framework-adapters) for cookie sessions and callback handling.

## Android

The Kotlin library is in the repository's `android/` directory.

- Namespace: `tab.aid.sdk`
- Minimum Android version: API 23
- Compile SDK: 36
- Authentication: Authorization Code with PKCE S256
- Artifact: Android Archive (AAR)

Use a versioned AAR from an official release and verify its published checksum. A GitHub Actions artifact is a temporary build output, not a stable release. Setup and API details are in the [Android guide](/projects/ace-id-sdk-android).

## iOS

The Swift Package exports the `AceID` product and targets iOS 15 or newer. It uses AppAuth-iOS for authorization and Keychain-backed storage.

See the [iOS guide](/projects/ace-id-sdk-ios) for installation, redirect handling, token refresh, and logout.

## Before shipping

- Use HTTPS for production issuers and redirect URIs.
- Register the exact callback URI with Ace ID.
- Keep client secrets on the server.
- Validate access tokens and enforce permissions in your API.
- Test callback errors, token refresh, logout, and expired sessions in your own app.

## Troubleshooting

**Callback rejected:** verify the registered redirect URI, issuer, and browser transaction storage.

**Refresh fails:** check that refresh tokens are enabled for the client, required scopes are configured, and the token has not expired or been revoked.

**Session disappears:** check the selected storage, browser storage policy, and session/token expiry.

## Related documentation

- [Ace ID overview](/projects/ace-id)
- [Ace ID API](/projects/ace-id-api)
- [Ace ID security](/projects/ace-id-security)
- [Framework and SSR guide](/projects/ace-id-sdk-framework-adapters)
- [SDK source and releases](https://github.com/aceyash-dev/ace-id-sdk)

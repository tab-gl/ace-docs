---
title: "Ace ID SDK"
description: "Install and configure the Ace ID JavaScript, TypeScript, Android, and iOS SDKs."
---

# Ace ID SDK

The SDK implements OpenID Connect (OIDC) sign-in with Authorization Code and PKCE. Use it to authenticate users with Ace ID. Application permissions and authorization decisions still belong on your server.

**Repository:** [aceyash-dev/ace-id-sdk](https://github.com/aceyash-dev/ace-id-sdk)

> **Release status:** version `0.2.3` is the planned release for the current SDK work and is not published yet. Do not install or distribute that version until the corresponding package and platform artifacts are available from an official release.

## JavaScript and TypeScript

### Install

After the version is published:

```bash
npm install ace-id-sdk
```

The package provides ESM, CommonJS, TypeScript declarations, a browser bundle, and separate `./server`, `./react`, `./testing`, and `./diagnostics` exports.

### Browser sign-in

Register the exact redirect URI with Ace ID before using it in the client.

```ts
import { AID } from "ace-id-sdk";

const aid = new AID({
  issuer: "https://identity.ace-base.cc",
  clientId: "your-public-client-id",
  redirectUri: "https://app.example.com/callback",
  requestTimeoutMs: 10_000,
});

await aid.signIn();

// Run this on the registered callback route.
const session = await aid.handleCallback();
console.log(session.user);
```

Call `handleCallback()` only on the callback route, and let the SDK validate the stored transaction and state before using the resulting session. The exact API and option types shipped with the installed package are authoritative.

The browser client includes `signIn()`, `handleCallback()`, `getSession()`, `isAuthenticated()`, `getUser()`, `getAccessToken()`, `getValidAccessToken()`, `signOut()`, and `refresh()`.

### Storage and timeouts

Browser storage defaults to `sessionStorage`. In Node.js or tests, provide an explicit storage implementation such as `MemoryStorage`. The request timeout must be a positive finite number; the default is 10 seconds.

Do not store confidential client secrets in browser code. Browser and mobile applications are public clients.

### Step-up authentication options

The browser client supports OIDC authorization hints including `prompt`, `loginHint`, `maxAge`, `acrValues`, and `uiLocales`, plus provider-specific `additionalParameters` that do not override reserved OAuth parameters.

These options ask the identity provider to change the authentication flow. They are not proof that a user completed MFA or met a risk policy. When `maxAge` is set, the SDK checks the returned ID token's `auth_time` against the requested age. Enforce sensitive actions and permissions on the server.

### AIDC project configuration

AIDC can store project settings in `.aid.json` and pass them to the SDK:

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

Use `createAIDFromProjectConfig()` to create a client from a configuration object. The SDK does not read `.aid.json` from disk or load `.env` files. AIDC owns those tasks; the SDK consumes the configuration passed to it.

### Server-side integration

Use the server export only in a trusted server runtime:

```ts
import { AIDServer } from "ace-id-sdk/server";

const aid = new AIDServer({
  issuer: "https://identity.ace-base.cc",
  clientId: process.env.ACE_ID_CLIENT_ID!,
  clientSecret: process.env.ACE_ID_CLIENT_SECRET!,
});

const tokens = await aid.exchangeCode(code, redirectUri);
const user = await aid.userInfo(tokens.accessToken);
```

Never import `ace-id-sdk/server` into a browser bundle or expose the client secret through public environment variables, props, or serialized page data. The server SDK exchanges protocol tokens; it does not create your application's session-cookie system.

### React and SSR

The optional React adapter is exported from `ace-id-sdk/react`. Install React 18 or newer in the application. Create the browser client in a client-only module and use the adapter's authentication state rather than duplicating the SDK callback flow.

For Next.js, SSR, cookie sessions, CSRF, and safe diagnostics, see the [framework and SSR guide](/projects/ace-id-sdk-framework-adapters).

## Android

The native Kotlin SDK is in the repository's `android/` directory.

- Namespace: `tab.aid.sdk`
- Minimum Android: API 23
- Compile SDK: API 36
- Authentication: Authorization Code + PKCE (S256)
- Distribution: Android Archive (AAR)

The Android SDK uses public-client authentication. Do not embed client secrets in an APK. Use a published release AAR and verify its checksum; workflow artifacts are build outputs, not stable releases.

See the [Android SDK guide](/projects/ace-id-sdk-android) for setup, sessions, token refresh, and release instructions.

## iOS

The repository includes a Swift Package with product `AceID`, targeting iOS 15 and newer. It uses AppAuth-iOS for OIDC authorization and Keychain-backed storage.

See the [iOS SDK guide](/projects/ace-id-sdk-ios) for package setup, redirect handling, token refresh, logout, and revocation.

## Security checklist

- Use HTTPS issuer and redirect URIs in production.
- Register exact callback URIs with the identity provider.
- Use Authorization Code with PKCE S256.
- Never ship a client secret in a browser or mobile application.
- Let the SDK validate authorization state and ID-token claims.
- Validate access tokens and enforce application permissions on the server.
- Keep tokens out of logs, URLs, and client-visible diagnostics.
- Test logout, refresh-token rotation, callback errors, and expired sessions before release.

## Troubleshooting

**Callback rejected:** check that the redirect URI matches the provider registration exactly, the issuer is unchanged, and browser transaction storage is available.

**Refresh fails:** confirm the client is configured to receive refresh tokens, the required scopes are registered, and the refresh token has not expired or been revoked.

**Session disappears:** check the configured storage, browser storage policies, expiration, and whether the provider invalidated the session.

## Other references

- [Ace ID overview](/projects/ace-id)
- [Ace ID API](/projects/ace-id-api)
- [Ace ID security](/projects/ace-id-security)
- [Framework and SSR guide](/projects/ace-id-sdk-framework-adapters)
- [SDK source and release workflows](https://github.com/aceyash-dev/ace-id-sdk)

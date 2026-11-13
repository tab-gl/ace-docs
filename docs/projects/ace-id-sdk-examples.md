---
title: "Ace ID SDK Examples"
description: "Runnable-shaped examples for browser TypeScript, React, Next.js, Android Kotlin and Android Java."
---

# Ace ID SDK Examples

Runnable-shaped integrations, one per platform. They are intentionally small and
copy-pasteable rather than a demo application.

| Directory | Shows |
| --- | --- |
| [`browser-typescript`](https://github.com/tab-gl/aid-sdk/blob/main/examples/browser-typescript/index.ts) | Plain browser flow: sign in, session state, profile, diagnostics. |
| [`react-app`](https://github.com/tab-gl/aid-sdk/blob/main/examples/react-app/App.tsx) | Provider, hooks, callback route and a protected route. |
| [`nextjs`](https://github.com/tab-gl/aid-sdk/tree/main/examples/nextjs) | App Router handlers with a sealed server session and an SSR page. |
| [`android-kotlin`](https://github.com/tab-gl/aid-sdk/blob/main/examples/android-kotlin/LoginActivity.kt) | Compose UI, lifecycle-aware login, session state, biometric unlock. |
| [`android-java`](https://github.com/tab-gl/aid-sdk/blob/main/examples/android-java/LoginActivity.java) | Callback-based login from Java. |

Each example assumes an Ace ID project with:

- an issuer URL such as `https://id.ace-base.cc`;
- a public client ID for the browser and Android apps;
- a confidential client (with secret) for server-side flows;
- the redirect URIs registered: `http://localhost:3000/callback.html`,
  `http://localhost:5173/auth/callback`, `https://app.example.com/api/auth/callback`
  and `com.example.app:/oauth/callback`.

Replace the placeholders before running anything.

Related documentation: [API](/projects/ace-id-sdk-api), [React](/projects/ace-id-sdk-react),
[Server](/projects/ace-id-sdk-server), [Android](/projects/ace-id-sdk-android),
[Errors](/projects/ace-id-sdk-errors), [Migration](/projects/ace-id-sdk-migration).

## Related resources

- [Ace ID SDK overview](/projects/ace-id-sdk)
- [Source on GitHub](https://github.com/tab-gl/aid-sdk)
- [ace-id-sdk on npm](https://www.npmjs.com/package/ace-id-sdk)

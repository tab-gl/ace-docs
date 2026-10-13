---
title: "Ace ID Mobile"
description: "Architecture, platform targets, authentication constraints, and CI for the Ace ID Flutter app."
---

# Ace ID Mobile

Ace ID Mobile is a Flutter client being added to the existing `aceyash-dev/ace-id` repository. The mobile workspace is named `mobile/`; this name is intentional and must not be changed to `android-app/`.

**Implementation status:** foundation in progress. The first milestone is the shared mobile UI shell and repeatable Android/iOS/web build jobs. Live account authentication and mutations are not considered implemented until the OIDC and API contracts are tested.

**Source:** [aceyash-dev/ace-id](https://github.com/aceyash-dev/ace-id/tree/feat/mobile-foundation/mobile)

## Decisions

- **Repository model:** monorepo. Keep the existing identity server and web app at the repository root.
- **App framework:** Flutter, with shared Dart UI and separate generated platform projects.
- **Workspace:** `mobile/`.
- **Initial build order:** mobile first; Android package first because it can be built on a Linux cloud runner. iOS follows on a macOS runner. Windows, macOS and Linux desktop targets are deferred until the mobile auth/API contract is established.
- **Platforms:** web, Android, iOS, Windows, Linux and macOS are the intended targets. The initial CI only covers web, Android and iOS.
- **Minimum Android:** Android 10 / API 29.
- **Theme:** minimal River palette, with restrained teal accent and neutral surfaces.
- **Navigation:** four tabs: Identity, Security, Apps and Activity.
- **Authentication:** OIDC Authorization Code + PKCE, with optional local biometric unlock. Biometrics do not replace server authentication.
- **Offline behavior:** limited read-only cache. Cached data must never authorize a protected action.
- **Release:** CI-built artifacts; production signing and store publishing require separately managed release credentials.
- **Icon:** reuse the exact existing `public/icon.png` asset. The mobile build syncs it into `mobile/assets/icon.png` before packaging so there is one source of truth.

## Repository layout

```text
ace-id/
├── src/                         # Existing Node.js / Express / OIDC server
├── public/                      # Existing website and source icon
├── test/                        # Existing server tests
├── .github/workflows/
│   ├── ci.yml                   # Existing server CI, preserved
│   └── mobile-ci.yml            # Flutter analysis, tests and build jobs
└── mobile/
    ├── lib/main.dart            # Shared app shell
    ├── test/                    # Flutter tests
    ├── tool/
    │   ├── prepare_platforms.sh # Generates Android, iOS and web scaffolds
    │   └── sync_brand_assets.sh # Copies the existing Ace ID icon
    ├── assets/icon.png          # Build-generated copy of public/icon.png
    ├── android/                 # Generated Android project
    ├── ios/                     # Generated iOS project
    ├── web/                     # Generated Flutter web project
    └── pubspec.yaml
```

Flutter-generated platform boilerplate is currently created by `mobile/tool/prepare_platforms.sh`. The Android, iOS and web project folders are generated during the build because Flutter owns that boilerplate; after the initial CI succeeds, decide whether to commit generated platform projects or keep them reproducibly generated. Do not hand-maintain divergent templates.

## Existing API inventory

The initial source audit found the following existing routes and modules:

| Area | Existing route/module |
|---|---|
| OIDC issuer | Existing `oidc-provider` configuration and discovery document |
| Sessions/devices | `GET /api/account/devices` and existing session-management helpers |
| Passkeys | `POST /api/account/passkeys/options`, `POST /api/account/passkeys`, `PATCH /api/account/passkeys/:id`, `DELETE /api/account/passkeys/:id` |
| Connected apps | `GET /api/account/connected-apps`, `DELETE /api/account/connected-apps/:grantId` |
| Activity | `GET /api/account/logs` |
| Subscription | `GET /api/subscription`, `GET /api/subscription/plans`, `GET /api/subscription/application-check`, `POST /api/subscription/checkout` |
| Recovery | Existing password reset, MFA/recovery and account-unfreeze modules; route-level request/response contracts still require inventory |

This is a route discovery inventory, not a complete API contract. Request bodies, response schemas, authorization requirements, reauthentication rules, rate limits and error codes must be recorded before connecting each screen. Do not assume an endpoint supports bearer-token authentication just because it exists.

## Authentication and compatibility

The current account helpers read Ace ID session cookies. Several browser mutation endpoints also use same-origin checks. A native app cannot rely on the browser cookie model or bypass those checks.

The next auth phase must:

1. Use OIDC Authorization Code + PKCE through the system browser.
2. Register exact redirect URIs and validate issuer, state and nonce as appropriate.
3. Verify which API routes can accept access tokens and define the expected audience/scopes.
4. Add an additive native API authorization layer only where required, after contract tests. Names such as `/api/mobile/v1/*` are proposals, not existing endpoints.
5. Preserve current website cookie flows and OIDC issuer behavior.
6. Use secure platform storage for tokens; never put tokens or recovery codes in the ordinary offline cache.
7. Clear account-specific cache on logout and account switch.

### Passkeys

The server currently uses `@passwordless-id/webauthn` and derives its relying-party ID and expected origin from the configured issuer. Native WebAuthn behavior must be validated for Android and iOS, including origin association, challenge lifetime, user verification, and credential counter handling. Do not expose native passkey enrollment as supported until a full registration and authentication test succeeds.

### Biometrics

Biometric unlock is local app protection only. It may unlock access to a securely stored session credential, but it cannot independently authenticate the user to the server or bypass token expiry/revocation.

## UI and offline contract

The first shell has four tabs: Identity, Security, Apps and Activity. The app deliberately shows an unconnected state and does not fabricate profile, session, activity or subscription data.

Offline mode is limited to a minimal profile snapshot and non-sensitive display preferences. Security mutations are disabled offline. Cached subscription state may be labelled stale for display only and must never authorize protected actions. Do not cache passwords, recovery codes, passkey private material, raw access tokens or refresh tokens in a general-purpose database.

## CI and release

`.github/workflows/mobile-ci.yml` is intended to:

- Generate Flutter platform scaffolds and sync the existing icon.
- Run Dart formatting, `flutter analyze --fatal-infos` and Flutter tests.
- Build the web target.
- Build the Android APK on Linux.
- Build an unsigned iOS app bundle on macOS and upload it separately.
- Keep the existing Node.js workflow independent and unchanged.

The initial iOS artifact is unsigned. Store distribution requires signing configuration and protected CI secrets; never commit certificates, provisioning profiles, keystores or passwords.

## Milestones

1. **Foundation:** workspace, River theme, tab shell, icon reuse, Flutter tests and CI.
2. **OIDC:** PKCE, callback handling, secure token lifecycle, logout and staging issuer tests.
3. **Contracted APIs:** sessions and identity first, then connected apps and activity.
4. **Sensitive features:** passkeys, recovery and subscription after per-route authorization tests.
5. **Offline and release:** restricted cache, logout invalidation, device testing, accessibility, signing and release pipeline.
6. **Desktop:** add Windows, macOS and Linux project scaffolds and build jobs after mobile auth is stable.

## Acceptance criteria

- Existing Node.js 22+, Express 5, `oidc-provider`, PostgreSQL and website authentication remain intact.
- Android 10 / API 29 is the minimum Android target.
- Web, Android and iOS builds run independently in CI; desktop builds are added in a later milestone.
- Existing routes are not silently repurposed and proposed endpoints are clearly labelled.
- All account mutations enforce server-side authorization and ownership.
- Tests cover invalid/expired tokens, logout, authorization failures and offline mutation prevention before live features ship.
- No feature is declared complete solely because a screen renders.

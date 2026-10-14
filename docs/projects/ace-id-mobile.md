---
title: "Ace ID Mobile"
description: "Current Android client architecture, OIDC configuration, build workflow, and remaining integration work."
---

# Ace ID Mobile

Ace ID Mobile is an Android-first Flutter client in the existing `aceyash-dev/ace-id` repository. The native application lives in `mobile/`; identity remains owned by the existing Ace ID issuer and Node.js/PostgreSQL service.

**Current status:** Android UI, AppAuth authorization-code flow, local secure token/profile storage, and Android APK CI are implemented in source. A fully verified production sign-in round trip and native account APIs are not yet demonstrated. Do not infer feature completion from a screen rendering or an APK compiling.

**Source:** [aceyash-dev/ace-id/mobile](https://github.com/aceyash-dev/ace-id/tree/master/mobile)

## Current implementation

- **Framework:** Flutter.
- **Android application ID:** `app.tab.aid` (in `mobile/android/app/build.gradle`).
- **OIDC redirect URI:** `app.tab.aid:/oauth2redirect`.
- **Issuer default:** `https://identity.ace-base.cc`.
- **Authentication package:** `flutter_appauth`, using the system browser and Authorization Code + PKCE.
- **Local credential storage:** `flutter_secure_storage`.
- **Screens:** sign-in, Overview, Security and Connected apps.
- **Account management:** current management links open the existing web account surface. Native sessions, activity, passkey, MFA, and connected-app APIs are not wired into the app yet.
- **CI targets:** Android APK only. iOS, Flutter web, desktop builds and store signing are not part of the current workflow.

The Android application ID is `app.tab.aid`. Keep `app.tab.aid:/oauth2redirect` registered on the public client. Changing either later requires coordinating the installed app identity and OIDC redirect registration.

## OIDC configuration

The app reads the following compile-time values:

| Dart define | Default | Purpose |
|---|---|---|
| `ACEID_ISSUER` | `https://identity.ace-base.cc` | Canonical OIDC issuer |
| `ACEID_MOBILE_CLIENT_ID` | empty | Registered public OIDC client ID |
| `ACEID_MOBILE_REDIRECT_URI` | `app.tab.aid:/oauth2redirect` | Native authorization callback |

The Android APK workflow passes the repository Actions variable `ACEID_MOBILE_CLIENT_ID` to `flutter build`. It is a **public client ID**, not a secret. Native clients must use the registered public-client configuration with Authorization Code + PKCE and must not embed a client secret, database URL, session secret, or signing key in the APK.

If `ACEID_MOBILE_CLIENT_ID` is empty, the app refuses native sign-in and the Android APK workflow fails before packaging. The repository variable is now configured; keep it set to the registered public client ID and verify the exact redirect URI above remains registered.

The code uses `flutter_appauth` to manage the authorization-code exchange. Do not treat locally decoded ID-token fields as authorization to call protected APIs. Server-side authorization, client registration, token audience/scopes, and exact redirect-URI validation remain authoritative.

## Token lifecycle and unfinished work

Current source stores access, refresh and ID tokens plus the profile snapshot and access-token expiry in platform secure storage. It refreshes expiring access tokens and attempts RP-initiated logout using the ID-token hint and registered post-logout redirect. Local credentials are cleared even if provider logout fails or is cancelled.

Before describing native login as production-ready, test a real authorization-code + PKCE round trip against a registered public client and verify login, callback, token exchange, issuer/audience/nonce handling, expiry, cancellation, and logout. The server CI live issuer smoke test currently passes with its configured `OIDC_TEST_ISSUER`, `OIDC_TEST_CLIENT_ID`, and `OIDC_TEST_REDIRECT_URI` values. This verifies issuer discovery/endpoint contracts, not a full native authorization-code round trip.

## Current screens versus live features

The Overview fetches account and subscription state. Security fetches device sessions and account activity; Connected apps lists grants and can revoke an owned grant. Password, passkey, MFA and other sensitive security settings still open the authenticated web account surface.

Existing server APIs include:

| Area | Existing route |
|---|---|
| Sessions/devices | `GET /api/account/devices` and the server's session-management helpers |
| Connected apps | `GET /api/account/connected-apps`, `DELETE /api/account/connected-apps/:grantId` |
| Activity | `GET /api/account/logs` |
| Passkeys | Existing `/api/account/passkeys/*` routes |
| Subscription | Existing `/api/subscription/*` routes |

The account read APIs resolve the current user from either the existing browser session or an opaque OIDC access token looked up by the provider. The connected-app revoke route checks the current user and grant ownership, and retains same-origin protection for browser requests. Keep server-side token expiry, authorization, ownership, error handling and rate limits authoritative.

## Security requirements

1. Use the system browser and Authorization Code + PKCE for native OIDC.
2. Use the registered public client ID and exact registered redirect URI. Never include a client secret in the client app.
3. Keep access/refresh tokens in platform secure storage, not preferences, logs, screenshots, or a general offline cache.
4. Implement token refresh or require a clean reauthentication when tokens expire; never let a cached profile authorize a protected operation.
5. Test issuer logout, local credential clearing and subsequent SSO sign-in behavior separately. Provider logout failure must never prevent local credential clearing.
6. Keep API authorization and resource ownership enforcement on the server. A JWT payload decoded for UI display is not a substitute for server-side checks.
7. Do not advertise passkeys, session management, activity, MFA or revocation as native capabilities until the relevant API flow and failure cases are tested.

## Build and CI

The canonical workflow is [`.github/workflows/mobile-ci.yml`](https://github.com/aceyash-dev/ace-id/blob/master/.github/workflows/mobile-ci.yml). It installs Flutter dependencies, formats and analyzes Dart, runs widget tests, generates the Android Gradle wrapper and builds universal plus ABI-specific release APKs. Artifacts are uploaded by GitHub Actions.

The build reads `ACEID_MOBILE_CLIENT_ID` from repository Actions variables. A deterministic Flutter dependency lockfile is not currently tracked in `mobile/`; the CI dependency resolution can therefore change as compatible package releases change. Commit and enforce `mobile/pubspec.lock` before treating build artifacts as reproducible release inputs.

Production release signing and store publishing require a separate protected signing configuration. Do not commit keystores, signing keys or passwords.

## Next milestones

1. Pin Flutter dependencies in a committed lockfile and verify repeatable builds.
2. Verify the registered public client ID, exact mobile callback, and real production/staging authorization-code + PKCE round trip on an Android device.
3. Add integration tests for refresh/expiry, issuer logout and subsequent sign-in.
4. Define bearer-token API contracts and wire Overview, Security and Connected apps to live authorized APIs.
5. Add tests for invalid/expired/revoked tokens, account switching, sign-out, authorization failures, and offline mutation prevention.
6. Preserve `app.tab.aid` as the final package ID and keep the matching redirect URI registered.
7. Add iOS support only when its project, redirect URI registration and CI build are implemented and verified.

## Acceptance criteria

- Android package identity and native redirect URI are stable and registered with the issuer.
- A registered public client signs in through Authorization Code + PKCE without a client secret.
- Real issuer round-trip tests pass; an optional/skipped smoke test is not counted as passing live auth.
- Tokens expire, refresh or reauthenticate predictably; logout behavior is tested.
- Native management screens call documented APIs with server-enforced authorization and ownership.
- Build dependencies are pinned and release builds are reproducible.
- ACE-DOCS reflects the implementation actually present on `master`; planned iOS/API work is not listed as complete.

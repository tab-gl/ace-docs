---
title: "Ace ID Deployment and Operations"
description: "Deployment, origin validation, runtime configuration, and operational checks for Ace ID."
---

# Ace ID Deployment and Operations

This runbook applies to the Node.js / Express / OpenID Connect service in [aceyash-dev/ace-id](https://github.com/aceyash-dev/ace-id). The Flutter client lives in the same repository under `mobile/`, but has an independent CI workflow and must not trigger website deployments when only mobile files change.

## Required configuration

- `ISSUER`: canonical HTTPS issuer URL. Keep it stable; clients validate it exactly.
- `DATABASE_URL`: PostgreSQL connection string from the secret manager.
- `SESSION_SECRET`: high-entropy secret shared by instances that must validate the same sessions.
- `JWKS_JSON`: current OIDC signing keys. Never commit private key material.
- `AUDIT_IP_HASH_KEY`: recommended independent high-entropy secret for keyed IP pseudonyms. If omitted, Ace ID falls back to `SESSION_SECRET`; rotation of that fallback changes pseudonyms.

Keep secrets out of logs, source control, client bundles and mobile packages.

## CI and deployment isolation

The repository has separate web and mobile workflows:

- Root application CI runs on web/server changes and ignores changes confined to `mobile/**` and `.github/workflows/mobile-ci.yml`.
- Mobile CI is triggered by `mobile/**`, its workflow, and shared source brand assets.
- Vercel uses `scripts/vercel-ignore-build.sh` through `vercel.json`. A diff consisting only of `mobile/**` and `.github/workflows/mobile-ci.yml` is skipped. Missing comparison metadata fails open and builds normally.
- Changes to shared website assets such as `public/icon.png` or `public/fonts/**` still deploy the website.

After changing Vercel project settings, verify a mobile-only commit is skipped and a root `src/` or `public/` change builds normally.

## Pre-deployment checklist

1. Verify `ISSUER`, database connectivity and signing-key configuration in the target environment.
2. Run `npm ci`, `npm run check`, `npm run check_ui` and `npm run check_security`.
3. Verify OIDC discovery, authorization-code + PKCE login, callback, token exchange, logout, revocation, MFA and recovery.
4. Confirm rate limits are shared across application instances and behave correctly during database failure.
5. Verify secure cookies, trusted proxy configuration, no-store headers and redacted structured logs.
6. Confirm database backups and a tested rollback plan before schema changes.
7. Check readiness and latency metrics after rollout; a successful build is not proof of a healthy production flow.

## Database and performance

- Tune `DATABASE_POOL_MAX` to the database connection budget across all running instances.
- Use `npm run benchmark:db` against staging with representative concurrency. It is a baseline, not a load test.
- Keep schema changes in reviewed, versioned migrations. Do not use startup code for unbounded or destructive cleanup.
- Alert on elevated authorization failures, rate-limit backend failures, database pool saturation and rising p95/p99 latency.

## Origin and proxy behavior

The browser Origin check is a CSRF defense, not authorization. Do not trust arbitrary Host headers or wildcard origins. Configure `TRUST_PROXY_HOPS` to match the actual trusted proxy chain; do not use a permissive value when the app can be reached directly.

## Mobile client boundary

The mobile app must use the existing Ace ID issuer with Authorization Code + PKCE and registered redirect URIs. Never embed a client secret, database credential, session secret or signing key in an APK/IPA. Existing cookie-authenticated browser APIs must not be assumed to accept mobile bearer tokens; document and test each API authorization contract before enabling it.

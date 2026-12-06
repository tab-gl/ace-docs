---
title: "Ace ID"
description: "A clear guide to Ace ID accounts, sign-in, OpenID Connect, passkeys, MFA, sessions, and account safety."
---

# Ace ID

Ace ID is The Ace Base identity service. It lets people sign in to their accounts and lets connected apps use Ace ID as their identity provider through OpenID Connect (OIDC).

- **Service:** [identity.ace-base.cc](https://identity.ace-base.cc)
- **Source code:** [aceyash-dev/ace-id](https://github.com/aceyash-dev/ace-id)
- **App setup:** [AIDC](/projects/aidc)
- **App integration:** [Ace ID SDK](/projects/ace-id-sdk)

This guide describes the `master` branch as checked on **6 December 2026**. Some features need outside service credentials before they can work in a deployment.

## At a glance

| What | What Ace ID supports |
| --- | --- |
| Sign-in | Email and password; GitHub, Microsoft, and Discord sign-in when configured |
| Identity | OpenID Connect sign-in and consent for connected apps |
| Profile | Username, display name, avatar, birthday, birth year, gender, and timezone |
| Email | Address checks, password recovery, account recovery, and optional notices |
| Extra account safety | TOTP authenticator codes, recovery codes, and WebAuthn passkeys |
| Devices | Trusted devices, session lists, sign-out, and QR sign-in approval |
| Connected apps | View and remove an app's access to your account |
| Account controls | Switch IDs, freeze or restore an ID, desktop keyboard shortcuts (`?`), and delete via `/me/configs` or `/delete-my-id` |

## Sign in and identity

### Your Ace ID account

Create an account with an email address and password. The sign-up flow checks the date of birth and age confirmation. Ace ID can send an email to verify the address. If the mail service is briefly unavailable, the account can still be created and the message can be sent later.

If you forget your password, use the password recovery flow. A frozen account has a separate email recovery path. Restoring it signs out other devices.

### Sign in with another service

Ace ID has active sign-in flows for:

- GitHub
- Microsoft
- Discord

Vercel and X are retired as sign-in providers; existing linked database rows are preserved without destructive migration.

These need the matching client keys and redirect settings. A flow in the source code does not mean every live deployment has switched it on. When linking accounts, Ace ID only trusts an outside email when that provider says the address is verified.

### OpenID Connect

Apps can use Ace ID through OpenID Connect. Set up the app in [AIDC](/projects/aidc), then follow the matching [SDK guide](/projects/ace-id-sdk) to add sign-in. The SDK and provider have contract and runtime checks for their OIDC flow.

## Your profile

The account pages let you manage your username, display name, avatar, date of birth, birth year, gender, and timezone. Your timezone and birthday are also used when Ace ID prepares birthday greetings.

## Keep your account safe

### Authenticator codes

You can add an authenticator app that makes time-based one-time passwords (TOTP). The account flow supports setup, confirmation, replacement, recovery codes, new recovery codes, and turning MFA off after an accepted check.

Changing a security factor also revokes trusted-device status where the security flow requires it.

### Passkeys

Ace ID supports WebAuthn passkeys for registration and sign-in. You can add, view, rename, and remove passkeys. Challenges are stored on the server, expire, are tied to their purpose, and can be used only once.

The passkey checks also cover real registration and sign-in payloads, challenge expiry and replay, wrong challenge purpose, bad origin, missing user verification, duplicate credentials, counter updates, account separation, deletion, trusted-device revocation, and concurrent challenge use. These tests use a disposable PostgreSQL database and the real WebAuthn verification functions.

### Devices and sessions

The Devices page shows your active sessions. You can trust or revoke a device, sign out one device, or sign out other sessions. Some sensitive actions ask you to verify your identity again.

### QR sign-in approval

A pending sign-in can show a QR code for approval from an account that is already signed in. You can review the request and approve or reject it.

### Connected apps

See which apps are connected to your Ace ID. You can remove an app's access. Each removal applies to the selected grant owned by your account.

## Account settings

The account area has separate pages for Profile, Security, Configs, Devices, Connected Services, and Danger.

- **Configs:** choose dark or light appearance and manage optional email notices.
- **Devices:** review sessions and trusted devices.
- **Connected Services:** see apps with access and remove their access.
- **Danger & Backup Deletion:** freeze or delete your Ace ID from `/me/configs`, or use the standalone backup deletion route at `/delete-my-id`.
- **Activity:** review, search, and filter sign-ins and security events at `/me/activity`, or export your audit log as JSON or CSV.
- **Desktop keyboard navigation:** use `1`–`3`, `g` chords (`g p`, `g s`, `g c`, `g a`, `g d`, `g v`), arrow keys on the tab bar, and `?` for the shortcuts overlay.
- **Freeze and restore:** freeze an account, then restore it through the email recovery flow.

Your appearance choice changes the page, not the server's sign-in rules.

## Email and birthday notes

You can verify your email and manage optional account notices. The unsubscribe link is for optional notices only. It does not turn off password resets, verification, account recovery, or important security messages.

Birthday greetings are sent only when the email is verified, optional notices are on, the account is not frozen, and a birthday is saved. Ace ID checks these rules both when it queues a greeting and before it sends one.

A PostgreSQL outbox keeps each person's birthday job for each year unique. Workers claim jobs safely, retry temporary failures with growing delays, and recover jobs left behind after a crash.

## Service health

- `GET /health/live` — tells whether the process is alive.
- `GET /health/ready` — tells whether the service is ready.
- `GET /api/health` — returns the app health response.

These routes are for service checks, not user sign-in.

## What has been tested, and what comes next?

Stage 2.3 is complete and merged into `master`. The PostgreSQL integration test at [`test/webauthn.integration.test.js`](https://github.com/aceyash-dev/ace-id/blob/master/test/webauthn.integration.test.js) runs real WebAuthn registration and sign-in checks, including challenge safety, invalid assertions, account boundaries, counters, and trusted-device changes.

The next planned work is Stage 3: security maturity. That work begins with a written threat model, then reviews abuse resistance, OIDC and OAuth security, sessions and credentials, infrastructure, and outside security testing. This does not mean an independent penetration test has already taken place.

External sign-in services also depend on live credentials and settings. Check the deployment before assuming every provider is enabled.

## Source and further reading

- [Ace ID source code](https://github.com/aceyash-dev/ace-id)
- [OIDC provider](https://github.com/aceyash-dev/ace-id/blob/master/src/oidc.js)
- [Passkey code](https://github.com/aceyash-dev/ace-id/blob/master/src/passkeys.js)
- [MFA code](https://github.com/aceyash-dev/ace-id/blob/master/src/mfa.js)
- [Session and device code](https://github.com/aceyash-dev/ace-id/blob/master/src/session.js)
- [Birthday email outbox](https://github.com/aceyash-dev/ace-id/blob/master/src/birthday-emails.js)
- [CI workflow](https://github.com/aceyash-dev/ace-id/blob/master/.github/workflows/ci.yml)

Wherefore trust the source over a guess: the live code and service are the final word when behaviour changes.

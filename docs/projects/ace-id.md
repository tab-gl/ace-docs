---
title: "Ace ID Identity Provider"
description: "Current implemented capabilities of Ace ID: OpenID Connect, account authentication, passkeys, MFA, account security, connected apps, and verified birthday email delivery."
---

# Ace ID Identity Provider

Ace ID is The Ace Base's identity service. It provides account authentication and an OpenID Connect (OIDC) identity provider for applications that integrate with it.

**Service:** [identity.ace-base.cc](https://identity.ace-base.cc)  
**Source:** [aceyash-dev/ace-id](https://github.com/aceyash-dev/ace-id)  
**Related developer integration guide:** [Ace ID SDK](/projects/ace-id-sdk)  
**Application management:** [AIDC](/projects/aidc)

This page describes functionality implemented in the `master` branch of the provider repository as inspected on **26 November 2026**. Provider capabilities that depend on external credentials are available only when the corresponding provider or service configuration is present.

## At a glance

| Area | Implemented capability |
| --- | --- |
| Identity protocol | OpenID Connect provider and authorization/consent flow |
| Account sign-in | Email and password; GitHub, Microsoft, and Vercel OAuth sign-in when configured |
| Account profile | Username, display name, avatar, date of birth, birth year, gender, and timezone |
| Email security | Email verification, password recovery, account recovery/unfreeze |
| Strong authentication | TOTP authenticator MFA, recovery codes, and WebAuthn passkeys |
| Session security | Trusted devices, active-device management, session revocation, and QR login approval |
| Connected applications | View connected OAuth applications and revoke individual grants |
| Account controls | Account switching, freeze/unfreeze, and account deletion |
| Notifications | Optional account notifications, unsubscribe handling, and birthday emails |

## Sign-in and identity

### Account authentication

Users can register with an email address and password, then sign in to their Ace ID. Registration includes date-of-birth and age confirmation checks. Email verification is supported; an account can be created even if the verification email cannot be delivered immediately.

Password recovery is available through the account recovery flow. Frozen accounts have a separate email-based unfreeze flow, which signs out other devices when the account is restored.

### Social sign-in

The provider contains OAuth sign-in flows for:

- **GitHub**
- **Microsoft**
- **Vercel**

These integrations require the relevant provider client credentials and redirect configuration. They are not guaranteed to be enabled in every deployment. Automatic account linking by email is restricted to identities for which the external provider asserts a verified email address.

### OpenID Connect

Ace ID runs an OIDC provider for applications that use Ace ID as their identity provider. Application/client configuration is managed through [AIDC](/projects/aidc). For application integration, use the [Ace ID SDK](/projects/ace-id-sdk), which implements the client-side and server-side integration flows.

The SDK's Authorization Code with PKCE flow and the provider's OIDC runtime are covered by the repository's contract and runtime checks. This page is a product overview, not a substitute for the SDK's integration reference.

## Account profile

The account area supports profile management, including:

- Username and display name.
- Avatar.
- Date of birth and birth year.
- Gender selection.
- Timezone.

Profile and account data are synchronized through the account APIs and session refresh paths. Date of birth is also used by the birthday-email scheduler.

## Account security

### Authenticator MFA

Users can enable time-based one-time password (TOTP) authentication with an authenticator app. The account security flow supports:

- Initial authenticator setup and confirmation.
- Authenticator replacement.
- One-time recovery codes.
- Recovery-code regeneration.
- MFA disablement using an accepted verification method.

MFA changes revoke trusted-device state as part of the corresponding security operation.

### Passkeys

Ace ID implements WebAuthn passkey registration and sign-in. Users can register, list, rename, and remove their passkeys. Passkey challenges are persisted server-side, purpose-scoped, and expire; a challenge is consumed once.

Passkeys are also used as a verification method for disabling authenticator MFA. Adding or removing a passkey triggers trusted-device revocation.

**Coverage note:** Passkey functionality is implemented in the provider. Dedicated end-to-end WebAuthn ceremony integration coverage is a separate hardening task and should not be inferred from the existing OIDC or MFA test results.

### Devices and sessions

The Devices area lists account sessions and provides controls to:

- See recognized device/session information.
- Trust or revoke a device.
- Sign out an individual device.
- Sign out other sessions.

Sensitive trust and sign-out operations require reauthentication where implemented by the route. Security-factor changes revoke trusted-device state.

### QR login approval

Ace ID supports a QR-based login approval flow. A pending sign-in can be reviewed and approved or rejected from an already authenticated account context. Pending approval requests can also be managed from the account security experience.

### Connected applications

Users can inspect applications connected to their Ace ID and revoke an individual authorization grant. Revocation is performed against the selected grant owned by the current account.

## Account settings and controls

The account interface separates Profile, Security, Configs, Devices, Connected Services, and Danger controls.

- **Configs:** appearance preference (dark/light), optional account email notifications, and account status controls.
- **Devices:** active sessions and trusted-device management.
- **Connected Services:** connected application grants and revocation.
- **Danger:** destructive account actions, including account deletion.
- **Freeze/unfreeze:** users can freeze an account and restore it through the email recovery flow.

The appearance preference is a user-interface setting. It does not change the server-side authentication policy.

## Email and birthday notifications

### Email verification and notification preferences

Ace ID supports email verification and account email-notification preferences. Users can unsubscribe from optional account notifications through a tokenized unsubscribe flow. Unsubscribing from optional notifications does **not** disable password resets, verification messages, recovery messages, or important security alerts.

### Birthday emails

Birthday greetings use the date of birth and timezone stored on the account. A birthday message is eligible only when all of the following are true at enqueue and again before delivery:

- The email address is verified.
- Optional email notifications are enabled.
- The account is not frozen.
- A date of birth is present.

Delivery is backed by a PostgreSQL outbox with a unique user/year key, explicit job states, bounded retries with exponential backoff, concurrent claiming using row locks with `SKIP LOCKED`, and stale-processing recovery after a crash. This prevents concurrent workers from claiming the same birthday job and allows interrupted work to be retried.

## Operational endpoints

The service exposes health routes for runtime monitoring:

- `GET /health/live` — process liveness.
- `GET /health/ready` — readiness check.
- `GET /api/health` — application health response.

These are operational endpoints, not authentication APIs.

## Verification and maturity

The provider repository's CI workflow runs syntax/UI checks, the security test suite against PostgreSQL, the OIDC SDK contract test, the OIDC runtime integration test, and a duplicate-HTML-ID check. The current suite includes PostgreSQL integration coverage for birthday outbox eligibility, idempotency, retry behavior, and stale-job recovery, plus MFA lifecycle coverage.

The following work is **not** represented as complete by this overview:

- Dedicated end-to-end WebAuthn registration and authentication ceremony integration coverage (Stage 2.3).
- The broader Stage 3 threat model, adversarial security assessment, and independent penetration testing.
- Any external social provider integration whose deployment credentials have not been configured.

A feature being present in source does not by itself prove that every deployment has configured its dependencies or that an independent security assessment has been completed.

## Source references

- [Provider repository](https://github.com/aceyash-dev/ace-id)
- [OIDC provider implementation](https://github.com/aceyash-dev/ace-id/blob/master/src/oidc.js)
- [Passkey implementation](https://github.com/aceyash-dev/ace-id/blob/master/src/passkeys.js)
- [MFA implementation](https://github.com/aceyash-dev/ace-id/blob/master/src/mfa.js)
- [Session and trusted-device implementation](https://github.com/aceyash-dev/ace-id/blob/master/src/session.js)
- [Birthday email outbox](https://github.com/aceyash-dev/ace-id/blob/master/src/birthday-emails.js)
- [Birthday outbox migration](https://github.com/aceyash-dev/ace-id/blob/master/supabase/migrations/20261126120000_add_birthday_email_outbox.sql)
- [CI workflow](https://github.com/aceyash-dev/ace-id/blob/master/.github/workflows/ci.yml)

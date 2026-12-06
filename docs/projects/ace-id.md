---
title: "Ace ID"
description: "Complete guide to Ace ID identity, sign-in, OpenID Connect, passkeys, MFA, devices, connected apps, recovery, privacy, and ID controls."
---

# Ace ID

Ace ID is The Ace Base identity service. It gives people one identity for signing in to connected applications and lets those applications use Ace ID through OpenID Connect (OIDC).

- **Service:** [identity.ace-base.cc](https://identity.ace-base.cc)
- **App management:** AIDC (https://console.ace-base.cc)
- **Developer integration:** [Ace ID SDK](/projects/ace-id-sdk)
- **Custom OIDC provider setup:** [Ace ID with Clerk](/projects/ace-id-clerk)

The implementation repository is private and is intentionally not linked from this public-facing product guide. This page describes the implementation reviewed on **6 December 2026**. Some integrations require deployment credentials or configuration, so code support does not guarantee that every option is enabled in every environment.

## Feature overview

| Area | Available capabilities |
| --- | --- |
| Sign-in | Email and password, GitHub, Microsoft, and Discord |
| Standards | OAuth 2.0, OpenID Connect, discovery, scopes, consent, and Authorization Code with PKCE-compatible clients |
| Profile | Email, username, display name, profile picture, birthday, birth year, gender, and timezone |
| Profile pictures | Upload, URL, Gravatar, and generated DiceBear avatar options |
| Password and email | Email verification, password changes, password reset, and recovery |
| Multi-factor security | TOTP authenticator, WebAuthn passkeys, and one-time recovery codes |
| Sign-in approval | Trusted devices, QR approval, and matching-number confirmation |
| Sessions | Active-device and session visibility, individual revocation, and sign-out controls |
| Connected identities | ID Binds for connecting and disconnecting supported social sign-in providers |
| Connected apps | Review OIDC grants and revoke an application's access |
| Security | Security checkup, sign-in anomaly alerts, recovery contact, and security activity |
| Activity | Search and filter sign-in/security history; export audit history as JSON or CSV |
| ID lifecycle | Switch IDs, freeze and restore an ID, and permanently delete an ID |
| Preferences | Light/dark theme, language, and haptic feedback, saved per device |
| Email notices | Optional welcome, birthday, and new-sign-in notices, plus essential security and recovery messages |
| Privacy | Privacy policy, terms, and self-service ID deletion |

## Create an ID and sign in

Create an Ace ID with an email address and password. Registration includes date-of-birth and age checks, and may require a Cloudflare Turnstile challenge when enabled by the deployment.

Email verification confirms control of the address. Verification links are designed so that opening a link for preview does not consume it; the user confirms the action on the page.

You can sign in with:

- Email address and password
- GitHub
- Microsoft
- Discord
- A registered passkey
- An authenticator code when multi-factor authentication is enabled

Vercel and X are retired sign-in providers. They are not presented as current sign-in options.

If you forget your password, use the password-reset flow. A frozen ID has a separate email-based restore flow. Restoring a frozen ID does not silently sign it in; sign in normally afterward and complete any required security checks.

## OpenID Connect and connected applications

Ace ID is an OpenID Connect identity provider built around OAuth 2.0. Applications can use the standard discovery document to find the authorization, token, UserInfo, and signing-key endpoints.

- **Issuer:** `https://identity.ace-base.cc`
- **Discovery:** [OpenID configuration](https://identity.ace-base.cc/.well-known/openid-configuration)
- **Common scopes:** `openid`, `profile`, and `email`
- **Flow:** Authorization Code; use PKCE with S256 where supported by the client.

When an application requests access, review its consent request and the identity scopes it asks for. Connected applications can be reviewed later, and an individual grant can be revoked.

Use AIDC (https://console.ace-base.cc) to create and manage applications and their OAuth/OIDC clients, credentials, branding, and redirect URIs. Use the [Ace ID SDK](/projects/ace-id-sdk) for supported web, server, and mobile integrations.

## Profile and profile pictures

The Profile area lets you manage:

- Username and display name
- Email address and verification status
- Birthday and birth year
- Gender and timezone
- Profile picture

Profile pictures can be selected from a device, supplied as a URL, generated with DiceBear, or loaded through Gravatar. Upload support accepts PNG, JPEG, WebP, and GIF images, subject to deployment storage configuration and upload limits.

## Sign-in protection

### Passkeys

Ace ID supports WebAuthn passkeys for passwordless sign-in. Passkeys can use a device's built-in authenticator, a synced passkey provider, or a compatible hardware security key. You can add, view, rename, and remove registered passkeys.

### Authenticator and recovery codes

You can configure a TOTP-compatible authenticator app. The setup flow provides a QR code and manual setup key, then asks you to confirm a current code.

One-time recovery codes provide a fallback when the authenticator is unavailable. You can regenerate them and copy or download the new set. Treat recovery codes like passwords; each code is intended for one use.

### New-device approval

Sign-in approval can require confirmation from a device that is already trusted. The approval flow supports QR scanning and matching-number confirmation, so you can check that the sign-in request on the new device matches the request shown on the trusted device.

### Trusted devices and sessions

The Devices area shows active sessions and device information. You can trust or revoke devices, sign out an individual session, and sign out other sessions. Sensitive actions may require you to verify your identity again.

Changing important authentication factors can revoke existing trusted-device status so an old trust decision does not bypass the updated security setup.

## Security checkup and recovery contact

The Security Checkup brings important security signals together, including:

- Whether the email address is verified
- Whether a passkey is configured
- Whether an authenticator is enabled
- Whether new-device approval is enabled
- Whether a backup recovery contact is configured
- The number of active sessions and remaining recovery codes

Ace ID can also flag sign-in anomalies based on recent security events and session activity. You can set a separate recovery email address from the primary Ace ID email address.

These checks help you review your setup; they are not a guarantee that an ID or device is risk-free.

## ID Binds

ID Binds lets you connect another supported social sign-in identity while already signed in to Ace ID. You can review connected providers and disconnect one when it is no longer needed.

A provider identity is linked to the current ID rather than silently replacing the current session. Ace ID prevents removal of the last usable sign-in method, and sensitive linking or unlinking actions are subject to re-authentication and request checks.

Current supported social providers are GitHub, Microsoft, and Discord.

## Activity and audit export

The Activity area provides a chronological view of sign-in and security events. You can search and filter the history, then export the audit log as JSON or CSV.

The export is intended to help you review activity associated with your ID. Keep downloaded exports private because they may contain device and security-event information.

## ID settings and preferences

The ID area includes Profile, Security, Configs, Devices, Connected Services, and Danger sections.

- **Configs:** choose light or dark appearance, set language, toggle haptic feedback, and manage optional email notifications.
- **Language:** English, Mandarin, and Hindi are supported; device-language matching is available. Untranslated content can remain in English.
- **Haptics:** optional feedback for supported interactions. It respects the device's reduced-motion preference.
- **Email notifications:** manage optional notices for welcome, birthday, and new sign-in events.
- **ID switching:** switch between IDs available in the current browser.
- **Desktop keyboard navigation:** use `1`–`3`, `g` navigation chords (`g p`, `g s`, `g c`, `g a`, `g d`, `g v`), arrow keys on the tab bar, and `?` to open the shortcuts overlay.
- **Freeze and restore:** freeze an ID to stop new sign-ins and remove active devices, then restore it through the email recovery flow.
- **Delete ID:** start deletion from the Danger area or use the standalone [Delete My ID](https://identity.ace-base.cc/delete-my-id) page.

Theme, language, and haptic preferences are stored per device. Changing them does not change the security policy applied to the ID.

## Email and birthday messages

Ace ID sends essential messages for tasks such as email verification, password reset, ID recovery, security changes, and sign-in alerts. These essential messages are separate from optional email notifications.

Optional notifications include welcome, birthday, and new-device sign-in messages. Birthday greetings require a saved birthday, a verified email address, enabled optional notifications, and an ID that is not frozen.

Unsubscribing from optional notices does not disable verification, password reset, recovery, or important security messages.

## Freeze, restore, and delete an ID

Freezing an ID is reversible. It blocks new sign-ins and removes active device sessions. Use the email restore flow to unfreeze it, then sign in again.

Permanent deletion is different: it cannot be undone. The self-service deletion flow is available in the Danger section and through the standalone [Delete My ID](https://identity.ace-base.cc/delete-my-id) route.

Deletion removes the ID's profile data, authentication credentials, passkeys, authenticator secrets, recovery codes, sessions, trusted devices, linked social sign-in identities, connected-app grants, email preferences, and pending verification or reset tokens. Uploaded profile imagery associated with the ID is also removed. Read the on-screen confirmation carefully before proceeding.

You can also read the [Privacy Policy](https://identity.ace-base.cc/privacy) and [Terms](https://identity.ace-base.cc/terms).

## Service health

These public health routes are intended for service monitoring, not user sign-in:

- `GET /health/live` — process liveness.
- `GET /health/ready` — service readiness.
- `GET /api/health` — application health response.

## Availability notes

Some capabilities depend on deployment settings and external credentials. In particular, social sign-in providers, email delivery, Turnstile, and profile-picture storage may not be enabled in every environment.

The product guide describes user-facing capabilities. It does not publish private implementation files, internal infrastructure configuration, secrets, or deployment-only endpoints.

## Related guides

- AIDC: manage connected applications (https://console.ace-base.cc)
- [Ace ID SDK](/projects/ace-id-sdk)
- [Ace ID with Clerk and custom OIDC providers](/projects/ace-id-clerk)

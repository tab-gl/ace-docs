---
title: "Ace ID"
description: "Complete guide to Ace ID identity, sign-in, OpenID Connect, passkeys, MFA, devices, connected apps, recovery, privacy, and ID controls."
---

# Ace ID

Ace ID is The Ace Base identity service. It gives people one identity for signing in to connected applications and lets those applications use Ace ID through OpenID Connect (OIDC).

- **Service:** [identity.ace-base.cc](https://identity.ace-base.cc)
- **App management:** [AIDC](/projects/aidc)
- **Developer integration:** [Ace ID SDK](/projects/ace-id-sdk)
- **Custom OIDC provider setup:** [Ace ID with Clerk](/projects/ace-id-clerk)

The implementation repository is private and is intentionally not linked from this public-facing product guide. This page describes the implementation reviewed on **30 December 2026**. Some integrations require deployment credentials or configuration, so code support does not guarantee that every option is enabled in every environment.

## Feature overview

| Area | Available capabilities |
| --- | --- |
| Sign-in | Email and password, magic link (email link or six-digit code), GitHub, Microsoft, Discord, passkeys, and authenticator codes |
| Standards | OAuth 2.0, OpenID Connect, discovery, scopes, consent, Back-Channel Logout, and Authorization Code with PKCE for public clients |
| Profile | Email, username, display name, profile picture, birthday, birth year, gender, and timezone |
| Public profile | Optional read-only public profile at `/profile/{username}` with a QR code and shareable link, theme presets, custom CSS, a Markdown signature, social badges, and up to three featured links |
| Profile pictures | Upload, URL, Gravatar, and generated DiceBear avatar options |
| Password and email | Email verification, password changes, password reset, recovery, alternate bound email addresses, and a backup recovery email |
| Multi-factor security | TOTP authenticator, WebAuthn passkeys, and one-time recovery codes |
| Sign-in approval | Trusted browsers, QR approval, and matching-number confirmation |
| Sessions | Active-device and session visibility, individual revocation, and sign-out controls |
| Connected identities | ID Binds for connecting and disconnecting supported social sign-in providers |
| Connected apps | Review OIDC grants and revoke an application's access |
| Security | Security checkup with a protection score, sign-in anomaly alerts, recovery contacts, password breach check, and security activity |
| Activity | Search and filter sign-in, security, account and notification history; export the audit log as JSON or CSV |
| Webhooks | Signed real-time alerts about your ID, delivered to a standard JSON, Discord, or Slack endpoint |
| ID lifecycle | Switch IDs, freeze and restore an ID, name a memorialisation nominee, and permanently delete an ID |
| Preferences | Light/dark theme and haptic feedback, saved per device |
| Email notices | Optional welcome, birthday, and new-sign-in notices, plus essential security and recovery messages |
| Privacy | Privacy policy, terms, and self-service ID deletion |

## Create an ID and sign in

Create an Ace ID with an email address and password. Registration includes date-of-birth and age checks, and may require a Cloudflare Turnstile challenge when enabled by the deployment.

Email verification confirms control of the address. Verification links are designed so that opening a link for preview does not consume it; the user confirms the action on the page.

You can sign in with:

- Email address and password
- A magic link emailed to your address, or the six-digit code in the same message
- GitHub
- Microsoft
- Discord
- A registered passkey
- An authenticator code when multi-factor authentication is enabled
- A trusted browser that is allowed to sign in without a password
- A temporary guest session

Federated OpenID Connect providers appear on the sign-in page only when the deployment has configured them. Vercel and X are retired sign-in providers. They are not presented as current sign-in options.

If you forget your password, use the password-reset flow. A frozen ID has a separate email-based restore flow. Restoring a frozen ID does not silently sign it in; sign in normally afterward and complete any required security checks.

## OpenID Connect and connected applications

Ace ID is an OpenID Connect identity provider built around OAuth 2.0. Applications can use the standard discovery document to find the authorization, token, UserInfo, and signing-key endpoints.

- **Issuer:** `https://identity.ace-base.cc`
- **Discovery:** [OpenID configuration](https://identity.ace-base.cc/.well-known/openid-configuration)
- **Common scopes:** `openid`, `profile`, and `email`
- **Flow:** Authorization Code only. The provider does not offer implicit or hybrid response types, public clients must use PKCE with `S256`, and ID tokens are signed with `RS256`.
- **Logout:** Back-Channel Logout for clients that register a `backchannel_logout_uri`.
- **Resource indicators (RFC 8707):** an authorization or token request may name a `resource` (an API URL). Ace ID accepts the registered resources — AIDC's MCP server (`https://console.ace-base.cc/api/mcp` and `…/mcp`) — and binds the access token to that audience with the resource's scopes. An unknown resource is refused with `invalid_target`.

When an application requests access, review its consent request and the identity scopes it asks for. Connected applications can be reviewed later, and an individual grant can be revoked.

Use [AIDC](/projects/aidc) to create and manage applications and their OAuth/OIDC clients, credentials, branding, and redirect URIs. Use the [Ace ID SDK](/projects/ace-id-sdk) for supported web, server, and mobile integrations.

## Profile and profile pictures

The Profile area lets you manage:

- Username and display name
- Email address and verification status
- Birthday and birth year
- Gender and timezone
- Profile picture

Profile pictures can be selected from a device, supplied as a URL, generated with DiceBear, or loaded through Gravatar. Upload support accepts PNG, JPEG, WebP, and GIF images, subject to deployment storage configuration and upload limits.

## Public profile

Ace ID can publish a read-only public profile for an ID at `https://identity.ace-base.cc/profile/{username}`. The profile is on by default and can be hidden from **Privacy → Public profile settings**; showing your Ace ID number on the card is a separate switch that is off by default.

- **Content:** a signature (Markdown, up to 200 words), up to 10 social badges, and up to three featured links. Ace ID fetches each link's Open Graph title, description, and preview image.
- **Themes:** server-owned presets — Ace (default), Midnight, Paper, Forest, Sunset, Ocean, Mono, and a seasonal Christmas preset that is available until 31 December 2026, 23:59 UTC. Every preset has a light and a dark palette, and both keep WCAG contrast.
- **Custom CSS:** up to 1 KB, validated on save. `@import` and `url()` must use an HTTPS stylesheet on `cdn.jsdelivr.net`, `unpkg.com`, or `cdnjs.cloudflare.com`; the profile page's CSP adds only the CDN origins that the CSS actually uses.
- **Sharing:** the Share button shows a QR code and profile link. You can also create temporary share links, which expire on the database clock and can be revoked at any time.

## Sign-in protection

### Passkeys

Ace ID supports WebAuthn passkeys for passwordless sign-in. Passkeys can use a device's built-in authenticator, a synced passkey provider, or a compatible hardware security key. You can add, view, rename, and remove registered passkeys.

### Authenticator and recovery codes

You can configure a TOTP-compatible authenticator app. The setup flow provides a QR code and manual setup key, then asks you to confirm a current code.

One-time recovery codes provide a fallback when the authenticator is unavailable. You can regenerate them and copy or download the new set. Treat recovery codes like passwords; each code is intended for one use.

### New-device approval

Sign-in approval can require confirmation from a device that is already trusted. The approval flow supports QR scanning and matching-number confirmation, so you can check that the sign-in request on the new device matches the request shown on the trusted device.

### Trusted browsers and sessions

**Trusted browsers** lists the browsers that can sign in to your ID without a password, and removing trust requires your current password. Removing trust does not sign the browser out; use **Devices** to end a session. Devices shows active sessions and device information, marks your current session, and lets you sign out an individual session or all other devices. Sensitive actions may require you to verify your identity again.

Changing important authentication factors can revoke existing trusted-device status so an old trust decision does not bypass the updated security setup.

## Security checkup and recovery contact

The Security Checkup brings important security signals together as a protection score (points out of 100), built from five weighted checks:

- Whether the email address is verified
- Whether a passkey or security key is configured for phishing-resistant sign-in
- Whether an authenticator is enabled
- Whether new-device login approval is enabled
- Whether a backup recovery contact is configured — a recovery email or a verified recovery contact

The page also shows the number of active sessions and the remaining recovery codes, and a failed checkup says why and offers **Try again**. Ace ID can also flag sign-in anomalies — an unusual sign-in location or environment, an automated block on repeated failed sign-ins, or a password found in a public breach. You can set a separate recovery email address from the primary Ace ID email address, and add recovery contacts that must confirm a recovery request.

These checks help you review your setup; they are not a guarantee that an ID or device is risk-free.

## ID Binds

ID Binds lets you connect another supported social sign-in identity while already signed in to Ace ID. You can review connected providers and disconnect one when it is no longer needed.

A provider identity is linked to the current ID rather than silently replacing the current session. Ace ID prevents removal of the last usable sign-in method, and sensitive linking or unlinking actions are subject to re-authentication and request checks.

Current supported social providers are GitHub, Microsoft, and Discord. The same page manages bound email accounts, lets you make a bound address primary, and holds the backup recovery email.

## Activity and audit export

The Activity area provides a chronological view of sign-in and security events. You can search and filter the history (all, login, security, account, apps, ID, and notifications), then export the audit log as JSON or CSV.

Notifications live in Activity: the bell in the account header carries an unread badge, and the Notifications filter lists the same items. Activity older than the retention window is moved to an archive table.

The export is intended to help you review activity associated with your ID. Keep downloaded exports private because they may contain device and security-event information.

## Webhooks

Webhooks let you receive signed real-time alerts about your ID without opening the site. Add up to five HTTPS endpoints under **Privacy → Webhooks**, choose the events each one receives, and pick a payload format: standard JSON signed with HMAC-SHA256 in the `X-AceID-Signature` header, Discord incoming webhook, or Slack incoming webhook. The signing secret is shown once and can be rotated; each webhook can send a test event and keeps a delivery log. Endpoints pause automatically after 10 consecutive failed deliveries, and localhost, private addresses, and redirect hops are blocked.

## ID settings and preferences

The account area is organised into three tabs: **Me**, **Security**, and **Configs**.

- **Me:** your profile card (display name, username, email and status, birthday, gender, Ace ID), the Share and Edit profile buttons, then **Privacy** (Public profile settings and Webhooks) and **ID Management** (memorialisation, freeze, delete).
- **Security:** Sign-in & credentials, ID Binds & recovery email, Authenticator & recovery, Connected Services, Devices, and Trusted browsers.
- **Configs:** Theme, Haptics, and Email notifications, plus support links for the Ace ID app and help.
- **Theme:** choose light or dark appearance.
- **Haptics:** optional feedback for supported interactions. It respects the device's reduced-motion preference.
- **Email notifications:** manage optional notices for welcome, birthday, and new sign-in events.
- **ID switching:** switch between IDs already signed in in the current browser, or add another ID.
- **Desktop keyboard navigation:** use `1`–`3`, `g` navigation chords (`g p`, `g s`, `g c`, `g a`, `g d`, `g v`), arrow keys on the tab bar, and `?` to open the shortcuts overlay.
- **Freeze and restore:** freeze an ID to stop new sign-ins and remove active devices, then restore it through the email recovery flow.
- **Memorialisation:** name a trusted nominee who can ask Ace ID support to memorialise your ID (read-only) or close it. The nominee never receives your password, active sessions, or private data, and support verifies each request before acting on it.
- **Delete ID:** start deletion from ID Management or use the standalone [Delete My ID](https://identity.ace-base.cc/delete-my-id) page.

The Ace ID interface is in English. Theme and haptic preferences are stored per device, and changing them does not change the security policy applied to the ID.

## Email and birthday messages

Ace ID sends essential messages for tasks such as email verification, password reset, ID recovery, security changes, and sign-in alerts. These essential messages are separate from optional email notifications.

Optional notifications include welcome, birthday, and new-device sign-in messages. Birthday greetings require a saved birthday, a verified email address, enabled optional notifications, and an ID that is not frozen.

Unsubscribing from optional notices does not disable verification, password reset, recovery, or important security messages.

## Freeze, restore, and delete an ID

Freezing an ID is reversible. It blocks new sign-ins and removes active device sessions. Use the email restore flow to unfreeze it, then sign in again.

Permanent deletion is different: it cannot be undone. The self-service deletion flow is available in ID Management and through the standalone [Delete My ID](https://identity.ace-base.cc/delete-my-id) route.

Deletion removes the ID's profile data, authentication credentials, passkeys, authenticator secrets, recovery codes, sessions, trusted devices, linked social sign-in identities, bound emails, webhooks, connected-app grants, email preferences, and pending verification or reset tokens. Uploaded profile imagery associated with the ID is also removed. Read the on-screen confirmation carefully before proceeding.

An ID can also be **memorialised** instead of deleted: the nominee you named in ID Management can ask support to turn the ID into a read-only memorial.

You can also read the [Privacy Policy](https://identity.ace-base.cc/privacy) and [Terms](https://identity.ace-base.cc/terms).

## Service health

These public health routes are intended for service monitoring, not user sign-in:

- `GET /health/live` — process liveness.
- `GET /health/ready` — service readiness.
- `GET /api/health` — application health response.
- `GET /metrics` — runtime metrics: event-loop delay and utilization, heap and external memory, and CPU.

## Availability notes

Some capabilities depend on deployment settings and external credentials. In particular, social sign-in providers, email delivery, Turnstile, and profile-picture storage may not be enabled in every environment.

The product guide describes user-facing capabilities. It does not publish private implementation files, internal infrastructure configuration, secrets, or deployment-only endpoints.

## Frequently asked questions

### What is Ace ID?

Ace ID is The Ace Base identity service. It gives people one identity for signing in to connected applications, and those applications connect to it with OpenID Connect (OIDC).

### Does Ace ID support passkeys and two-factor sign-in?

Yes. Ace ID supports WebAuthn passkeys, authenticator (TOTP) codes and one-time recovery codes. New devices can be approved with trusted browsers, QR approval or matching-number confirmation.

### Is Ace ID an OpenID Connect provider?

Yes. Ace ID publishes OIDC discovery, uses Authorization Code with PKCE for public clients, and supports scopes, consent and Back-Channel Logout.

### How do I connect an application to Ace ID?

Create the application in [AIDC](/projects/aidc), register its redirect URIs and scopes, then integrate with the [Ace ID SDK](/projects/ace-id-sdk) or any standards-based OAuth/OIDC client.

### Can I export my activity or delete my ID?

Yes. The audit log exports as JSON or CSV from the activity view. ID Management also has a self-service deletion flow that permanently removes the ID; a nominated recovery contact can instead ask for the ID to be memorialised.

### Which emails does Ace ID send?

Essential messages — email verification, password reset, security changes and sign-in alerts — are always sent. Optional welcome, birthday and new-device notices can be turned off without disabling them.

## Related guides

- [AIDC: manage connected applications](/projects/aidc)
- [Ace ID SDK](/projects/ace-id-sdk)
- [Ace ID with Clerk and custom OIDC providers](/projects/ace-id-clerk)

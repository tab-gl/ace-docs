---
title: "Ace ID with Clerk and Custom OAuth Providers"
description: "Connect Ace ID to Clerk and other platforms that accept custom OpenID Connect identity providers."
---

# Ace ID with Clerk and custom OAuth providers

Ace ID can sign users in to applications that support a **custom OpenID Connect (OIDC) provider**. This includes Clerk's custom social connection flow and other platforms that let you enter an OIDC discovery URL and client credentials.

This guide uses Clerk for the walkthrough. The same provider details apply to other OIDC-compatible platforms, although their dashboard labels will differ.

## Ace ID provider details

Use these production values when configuring the external platform:

| Setting | Value |
| --- | --- |
| Provider name | Ace ID |
| Issuer | `https://identity.ace-base.cc` |
| Discovery endpoint | `https://identity.ace-base.cc/.well-known/openid-configuration` |
| Scopes | `openid profile email` |
| Flow | Authorization Code with PKCE (`S256`) where supported |

The discovery document supplies the authorization, token, UserInfo, and signing-key endpoints. Prefer discovery over copying endpoint URLs by hand.

## Before you begin

- An Ace ID account with access to the [AIDC console](https://console.ace-base.cc/).
- A Clerk application, or an account on another platform that supports custom OIDC providers.
- Access to both dashboards so you can copy the client credentials and callback URL.

## Connect Ace ID to Clerk

### 1. Create an OAuth/OIDC client in AIDC

1. Open the [AIDC console](https://console.ace-base.cc/) and sign in with your Ace ID account.
2. Create or select the application that will represent your Clerk integration.
3. Open its OAuth/OIDC client settings and create a client.
4. Copy the **Client ID** and **Client Secret**. Keep the secret private; do not put it in browser code or a public repository.

You will add Clerk's callback URL to this client's allowed redirect URIs in a later step. A redirect URI must match exactly, including the scheme, host, path, and any trailing slash.

### 2. Add Ace ID as a custom social connection in Clerk

1. Open the [Clerk Dashboard](https://dashboard.clerk.com/) and select your application.
2. Go to **SSO connections**.
3. Select **Add connection**, then choose **For all users**.
4. Open the **Custom provider** tab.
5. Enter these values:

   | Clerk field | Value |
   | --- | --- |
   | Name | `Ace ID` |
   | Key | `aceid` (or another unique key; Clerk does not let you change it later) |
   | Discovery Endpoint | `https://identity.ace-base.cc/.well-known/openid-configuration` |
   | Client ID | The value copied from AIDC |
   | Client Secret | The value copied from AIDC |

6. If Clerk offers **Use PKCE**, enable it. Use the Authorization Code flow and PKCE with `S256` where configurable.
7. Select **Add connection**. Clerk creates the connection and displays its **Authorized redirect URLs**.

### 3. Register Clerk's callback URL in AIDC

1. Copy the Authorized redirect URL shown by Clerk. Do not construct or edit it yourself.
2. Return to the matching application/client in AIDC.
3. Add the exact URL to the client's allowed **Redirect URIs** and save the client.
4. Return to Clerk and save the connection if the dashboard asks you to.

The redirect URL registered in Ace ID must be the same URL Clerk sends in its authorization request. A mismatch is rejected by Ace ID.

### 4. Check attribute mapping and enable the connection

Ace ID returns standard OIDC identity claims. In Clerk's **Attribute mapping** section, check that the provider claims map to the expected user fields:

| User field | OIDC claim |
| --- | --- |
| User ID | `sub` |
| Email address | `email` |
| Email address verified | `email_verified` |
| First / display name | `name` |
| Username | `preferred_username` |
| Profile image | `picture` |

Ace ID returns `email_verified` as a boolean. Map that claim instead of marking every email as verified by default. Only use a trusted provider's verified-email signal when deciding whether an account email is verified.

When the mapping is correct, enable the connection in Clerk.

### 5. Test sign-in

1. Open your Clerk application's sign-in page.
2. Choose **Ace ID** from the available sign-in methods.
3. Sign in with an Ace ID account and review the consent screen.
4. Confirm Clerk returns to your application and creates or signs in the expected user.
5. Check Clerk's application logs if the callback fails.

## Use Ace ID with another platform

For Auth.js, an internal developer portal, or another service with a **custom OIDC provider** option, use the same issuer, discovery endpoint, client ID, and client secret. Register that platform's exact callback URL in the Ace ID client, request `openid profile email`, and use Authorization Code with PKCE (`S256`) when supported.

If the platform asks for individual endpoint URLs, read them from Ace ID's discovery document rather than guessing them. If it asks for a UserInfo URL or signing keys URL, use the values advertised by discovery.

A platform that only supports a fixed list of social providers, with no custom OIDC option, cannot be configured this way unless it adds custom-provider support.

## Clerk social connection or enterprise SSO?

Use **For all users → Custom provider** when you want anyone using your Clerk sign-in page to choose Ace ID as a social sign-in method.

Use Clerk's **Custom OIDC Provider enterprise connection** when you are setting up SSO for specific email domains or organizations. That is a different Clerk flow with domain or organization restrictions and may require a paid Clerk plan.

## Troubleshooting

| Error or symptom | What to check |
| --- | --- |
| `invalid_redirect_uri` | The callback URL in AIDC does not exactly match Clerk's Authorized redirect URL. Copy it again from Clerk. |
| `invalid_client` | Check that the Client ID belongs to the correct AIDC application and that the Client Secret was copied correctly. |
| `invalid_scope` | Request only `openid`, `profile`, and `email` for this sign-in flow. |
| PKCE or `invalid_request` error | Use Authorization Code and enable PKCE with `S256` if Clerk exposes the option. |
| Email or profile fields are missing | Check Clerk's attribute mapping and confirm the requested scopes include `profile` and `email`. |
| Email appears unverified | Map the `email_verified` claim. Do not force the value to `true` to hide a mapping problem. |

## References

- [Clerk: Add a custom OAuth provider as a social connection](https://clerk.com/docs/guides/configure/auth-strategies/social-connections/custom-provider)
- [Clerk: Add a custom OIDC provider as an enterprise connection](https://clerk.com/docs/guides/configure/auth-strategies/enterprise-connections/oidc/custom-provider)
- [Ace ID service](https://identity.ace-base.cc/)
- [AIDC console](https://console.ace-base.cc/)
- [Ace ID OIDC provider source](https://github.com/aceyash-dev/ace-id/blob/master/src/oidc.js)

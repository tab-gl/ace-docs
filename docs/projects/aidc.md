---
title: "AIDC | Ace Identity Developer Console"
description: "Register Ace ID apps and manage OAuth 2.0, OpenID Connect, redirect URIs, scopes, credentials and branding in AIDC."
---

# AIDC: Ace Identity Developer Console

AIDC (Ace Identity Developer Console) is the browser-based developer console for applications that use **Ace ID**. Developers use it to register applications and manage the OAuth 2.0 and OpenID Connect settings those applications need for sign-in.

<div class="aidc-overview">
  <div class="aidc-overview__intro">
    <span class="aidc-eyebrow">ACE ID · DEVELOPER CONSOLE</span>
    <p class="aidc-overview__lead">One place to register an app, configure its identity client, and manage the settings that connect it to Ace ID.</p>
    <div class="aidc-overview__actions">
      <a class="aidc-action aidc-action--primary" href="https://console.ace-base.cc/">Open AIDC <span aria-hidden="true">↗</span></a>
      <a class="aidc-action" href="/projects/ace-id-sdk">Read the integration guides <span aria-hidden="true">→</span></a>
    </div>
  </div>
  <div class="aidc-bento" aria-label="AIDC capabilities">
    <a class="aidc-bento__card aidc-bento__card--lead" href="https://console.ace-base.cc/">
      <span class="aidc-bento__index">01 / APPLICATIONS</span>
      <strong>Register your app</strong>
      <span class="aidc-bento__copy">Create and manage the applications associated with your Ace ID account.</span>
      <span class="aidc-bento__link">Open the console <span aria-hidden="true">↗</span></span>
    </a>
    <div class="aidc-bento__card aidc-bento__card--accent">
      <span class="aidc-bento__index">02 / PROTOCOL</span>
      <strong>OAuth 2.0 + OpenID Connect</strong>
      <span class="aidc-bento__copy">Configure the client settings used by your application during sign-in.</span>
    </div>
    <div class="aidc-bento__card">
      <span class="aidc-bento__index">03 / REDIRECTS</span>
      <strong>Control callback destinations</strong>
      <span class="aidc-bento__copy">Manage sign-in redirect URIs and post-logout redirect URIs.</span>
    </div>
    <div class="aidc-bento__card">
      <span class="aidc-bento__index">04 / ACCESS</span>
      <strong>Scopes and credentials</strong>
      <span class="aidc-bento__copy">Choose requested identity claims and manage application credentials.</span>
    </div>
    <div class="aidc-bento__card">
      <span class="aidc-bento__index">05 / OPERATIONS</span>
      <strong>Branding, activity and health</strong>
      <span class="aidc-bento__copy">Review the application-facing identity experience, activity and operational status.</span>
    </div>
  </div>
  <p class="aidc-overview__note">AIDC is the management interface. The Ace ID identity service performs identity operations; your application integrates with that service using an SDK or the documented OAuth/OIDC flow.</p>
</div>

## What can you manage with AIDC?

AIDC provides a browser-based interface for the application configuration connected to Ace ID:

- **Applications:** create and manage applications associated with your Ace ID account.
- **OAuth and OIDC configuration:** manage the identity client settings used by your applications.
- **Redirect URIs:** register the callback destinations used by sign-in flows.
- **Post-logout redirect URIs:** choose where Ace ID may send users after sign-out. If none are listed, the redirect URIs are used.
- **Scopes:** choose the identity claims each application may request.
- **Credentials:** manage application credentials through the console.
- **Branding:** configure the application-facing identity experience.
- **Activity and health:** review application activity and operational status.
- **API access:** create a REST API key, service clients, and sign in to the MCP server under **Settings**.

The exact operations available depend on the identity service and the permissions of the signed-in account.

## Client types and redirect URI rules

Applications created in AIDC are **public clients** by default. They use Authorization Code with Proof Key for Code Exchange (PKCE) with the `S256` challenge method, and they do not have a client secret. A web application can be created as a **confidential client** instead (`client_secret_basic`): Ace ID issues a client secret, shown once at creation and stored sealed in the client registry. Native applications cannot be confidential.

- Web application redirect URIs must use `https`.
- `http` redirect URIs are allowed for localhost development only.
- Native applications can use private-use URI schemes, such as `com.example.app:/callback`.

These rules are part of the client configuration model. Do not put a client secret in a browser application or treat a public client as a confidential server-side client.

## How AIDC fits into Ace ID

AIDC is the **management console**, not the identity provider or an SDK. Your application integrates with the Ace ID identity service. The service handles identity operations, while a supported SDK or a standards-based OAuth/OIDC flow connects your application to it.

For implementation details, start with the [Ace ID SDK guide](/projects/ace-id-sdk). It links to the JavaScript/TypeScript, React, server, Android, iOS, Python, Go, Rust, Dart, Flutter and PHP integration guides.

## API access

A signed-in developer manages API access under **Settings**. The console's own `/api/*` routes take the session cookie and a CSRF token; the public REST API and the MCP server take a bearer token.

### REST API

The REST API is served under `/api/v1/*` and accepts `Authorization: Bearer <token>` with either credential:

- **REST API key** — a static key (`aidc_sk_…`, shown once) created under **Settings → REST API key**. A developer holds one live key: creating another replaces the previous one, and rotating or revoking stops the old key immediately. It has full read and write access to the developer's applications.
- **Service client token** — an Ace ID `client_credentials` access token from an OAuth client created under **Settings → OAuth clients (MCP)**. Its `aidc:read` and `aidc:write` scopes decide what it may do: reads need `aidc:read`, changes need `aidc:write`.

### MCP server

AIDC serves an MCP server at `POST https://console.ace-base.cc/api/mcp` (the backend also answers `POST /mcp`). It is **OAuth only**: a REST API key is refused with `401 OAUTH_TOKEN_REQUIRED`. It accepts either:

- a **user-delegated** access token for the developer's own Ace ID account — from **Sign in to MCP** in the console, or from an MCP client's own OAuth sign-in — or
- a **`client_credentials`** access token of a service client, which is what the `aidc-mcp` stdio bridge uses.

The server is stateless Streamable HTTP (JSON-RPC 2.0) and exposes 18 tools over applications, redirect URIs, scopes, branding, credentials, analytics and user search.

OAuth discovery works end to end:

1. A call without a token answers `401` with `WWW-Authenticate: Bearer resource_metadata="https://console.ace-base.cc/api/.well-known/oauth-protected-resource"`.
2. That RFC 9728 document names Ace ID (`https://identity.ace-base.cc`) as the authorization server and lists the scopes `openid`, `aidc:read`, `aidc:write` and `offline_access`.
3. The client signs the developer in at Ace ID with authorization code + PKCE and names the MCP server as its resource indicator (RFC 8707): `resource=https://console.ace-base.cc/api/mcp`. Ace ID accepts the MCP server's URL as a resource and binds the access token to it (its audience and its `aidc:read` / `aidc:write` scopes); an unknown resource is refused with `invalid_target`.
4. Every call sends `Authorization: Bearer <access token>`.

**Sign in to MCP** (Settings → OAuth clients (MCP)) runs the same flow from the console: it creates a dedicated public client in Ace ID for the developer (scopes `openid aidc:read aidc:write`, redirect URI `{origin}/api/mcp/oauth/callback`), keeps the resulting access token on the console session and shows it with its one-hour expiry so it can be copied into an MCP client. Tokens expire after an hour; sign in again to renew one.

A client that only speaks stdio (Claude Code, Cursor, Claude Desktop) runs the `aidc-mcp` bridge from the AIDC repository's `cli/aidc-mcp` folder, which forwards stdio messages to the MCP endpoint with a bearer token:

```sh
claude mcp add aidc -- node cli/aidc-mcp/src/index.js
```

Set `AIDC_CLIENT_ID` and `AIDC_CLIENT_SECRET` from **Settings → OAuth clients (MCP)** for the bridge to fetch and refresh a `client_credentials` token, or pass a token directly with `AIDC_MCP_TOKEN`.

## Deployment and security model

The React and TypeScript console frontend is separate from the API and identity-sensitive operations, which are maintained and deployed independently.

The production console uses same-origin `/api` and `/auth` proxy routes to communicate with its backend. The backend must be configured for the production console origin and its session and CSRF model.

::: warning Keep secrets out of frontend builds
Never place backend secrets in frontend environment variables. Values exposed through `VITE_*` variables are delivered to the browser and must be treated as public.
:::

## Publisher and support

AIDC is part of the Ace ID developer platform from **The Ace Base**, an independent technology organization based in India. The console is a web application; this country-level publisher information does not imply that the service is restricted to India.

- **Console:** [console.ace-base.cc](https://console.ace-base.cc/)
- **Identity service:** [identity.ace-base.cc](https://identity.ace-base.cc/)
- **SDK documentation:** [Ace ID SDK](/projects/ace-id-sdk)

## Frequently asked questions

### What does AIDC stand for?

AIDC stands for Ace Identity Developer Console. It is the browser-based console developers use to register applications and manage the OAuth 2.0 and OpenID Connect configuration used with Ace ID.

### What is AIDC used for?

Use AIDC to create and manage Ace ID applications, configure OAuth and OIDC client settings, register redirect URIs, choose scopes, manage credentials and configure application branding. It also provides application activity and health information.

### Is AIDC an identity provider or an SDK?

No. AIDC is the application-management console. The Ace ID identity service performs identity operations, while the Ace ID SDK provides libraries and integration guidance for adding sign-in to an application.

### Where can I configure OAuth redirect URIs?

Sign in to the [AIDC console](https://console.ace-base.cc/), open the relevant application and edit its redirect URI settings.

### Where do I configure a post-logout redirect URI?

Open the application in AIDC, go to **Redirect URIs**, and add the destination under **Post-logout redirect URIs**. If no post-logout redirect URI is listed, the registered redirect URIs are used.

### Does an AIDC application have a client secret?

Applications created in AIDC are public clients by default: Authorization Code with PKCE (`S256`) and no client secret. A web application can be created as a confidential client instead, with a client secret shown once at creation. Do not embed backend secrets in browser code.

### Which redirect URI schemes are supported?

Web application redirect URIs must use HTTPS, with HTTP allowed for localhost development. Native applications can use private-use schemes such as `com.example.app:/callback`.

### Where should I start when integrating Ace ID into an application?

Start with the [Ace ID SDK documentation](/projects/ace-id-sdk) and choose the integration guide for your runtime. AIDC configures the application; the SDK or OAuth/OIDC flow integrates sign-in.

### Does the AIDC frontend perform identity operations?

No. The console frontend is separate from the API and identity-sensitive backend. It manages application settings through the configured same-origin API and authentication routes.

### How do I connect an MCP client to AIDC?

Use the MCP server at `https://console.ace-base.cc/api/mcp`. An MCP client that supports OAuth discovery signs in at Ace ID with authorization code + PKCE and requests that URL as its resource indicator. Otherwise, open **Settings → OAuth clients (MCP)** and use **Sign in to MCP** to get an access token, or run the `aidc-mcp` stdio bridge with a service client's client id and secret.

### Does the AIDC MCP server accept a REST API key?

No. The MCP server takes OAuth access tokens only — a user-delegated token or a service client's `client_credentials` token. A REST API key (`aidc_sk_…`) is refused there with `401 OAUTH_TOKEN_REQUIRED`; use it with the `/api/v1/*` REST API instead.

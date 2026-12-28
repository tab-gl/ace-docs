---
title: "AIDC | Ace Identity Developer Console"
description: "AIDC is the Ace Identity Developer Console for managing Ace ID apps, OAuth/OIDC clients, redirect URIs, credentials, branding, activity, and health."
---

# AIDC: Ace Identity Developer Console

AIDC (Ace Identity Developer Console) is the web console for managing applications connected to **Ace ID**. It gives developers one place to configure OAuth 2.0 and OpenID Connect clients, manage redirect URIs and credentials, customize application branding, and review activity and operational health.

- **Console:** [console.ace-base.cc](https://console.ace-base.cc/)
- **Documentation:** [Ace ID SDK](/projects/ace-id-sdk)
- **Identity service:** [identity.ace-base.cc](https://identity.ace-base.cc/)

## What can you manage with AIDC?

AIDC provides a browser-based interface for the application configuration connected to Ace ID.

- **Applications:** create and manage the applications associated with your Ace ID account
- **OAuth and OIDC configuration:** configure the identity client settings used by your applications
- **Redirect URIs:** manage the callback destinations registered for sign-in flows
- **Post-logout redirect URIs:** choose where Ace ID may send users after sign-out; with none listed, the redirect URIs are used
- **Scopes:** choose the identity claims each application may request
- **Credentials:** manage application credentials through the console
- **Branding:** configure the application-facing identity experience
- **Activity and health:** review application activity and operational status

The exact operations available depend on the identity service and the permissions of the signed-in account.

## Client types

Applications created in AIDC are public clients: they use Authorization Code with PKCE (`S256`) and have no client secret. Web applications need `https` redirect URIs (`http` is allowed for localhost only). Native applications can also use private-use schemes such as `com.example.app:/callback`.

## How does AIDC fit into Ace ID?

AIDC is the management interface. Your application integrates with the Ace ID identity service using a supported SDK or the documented OAuth/OIDC protocol flow.

For implementation details, start with the [Ace ID SDK guide](/projects/ace-id-sdk). It covers JavaScript, TypeScript, React, server-side integration, Android, and related authentication behavior.

## Deployment and security model

The React and TypeScript console frontend is separate from the API and identity-sensitive operations, which are maintained and deployed independently.

The production console uses same-origin `/api` and `/auth` proxy routes to communicate with its backend. The backend must be configured for the production console origin and its session/CSRF model.

**Never place backend secrets in frontend environment variables.** Values exposed through `VITE_*` variables are delivered to the browser and must be treated as public.

## Frequently asked questions

### What is AIDC?

AIDC is the Ace Identity Developer Console. It is the web interface developers use to manage applications and their Ace ID OAuth/OIDC configuration.

### Is AIDC an identity provider or an SDK?

No. AIDC is the management console. The identity service handles identity operations, while the Ace ID SDK provides libraries for integrating sign-in into applications.

### Where can I configure OAuth redirect URIs?

Sign in to the [AIDC](https://console.ace-base.cc/) and open the relevant application configuration.

### Where do I set the post-logout redirect URI?

Open the application, go to **Redirect URIs**, and add it under **Post-logout redirect URIs**.

### Where should I start when integrating Ace ID into an application?

Start with the [Ace ID SDK documentation](/projects/ace-id-sdk) and choose the integration guide for your runtime.

### Does the console handle identity operations?

No. The identity service handles identity operations, while the console provides application-management controls. The API and identity-sensitive backend are maintained and deployed separately.

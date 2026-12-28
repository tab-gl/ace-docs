---
layout: home
title: "The Ace Base Documentation"
description: "Clear guides to The Ace Base, its projects, and the tools behind them."

hero:
  name: "The Ace Base"
  text: "Documentation"
  tagline: "Where Better Begins"
  actions:
    - theme: brand
      text: Explore the projects
      link: /projects
    - theme: alt
      text: About us
      link: /about

features:
  - title: "Ace ID"
    details: "One home for sign-in, ID security, passkeys, and connected apps."
    link: /projects/ace-id
  - title: "AIDC"
    details: "Manage the apps that use Ace ID and their sign-in settings."
    link: /projects/aidc
  - title: "Ace ID SDK"
    details: "Add Ace ID sign-in to web, server, and mobile apps."
    link: /projects/ace-id-sdk
  - title: "Ace ID CLI"
    details: "Manage your Ace ID apps and projects from the terminal."
    link: /projects/aid-cli
  - title: "Projects"
    details: "Meet the tools and services built by The Ace Base."
    link: /projects
---

## What is Ace ID, and what can I do with it?

Ace ID is The Ace Base's identity service: the thing that signs people in. It is an
OpenID Connect provider, so an app asks Ace ID who the person is and gets back a
session, an ID token and a profile — the app never stores a password.

**What you can do with it**

- **Sign people in** with email and password, configured social providers, or
  passkeys, on web, server, Android and iOS.
- **Keep sessions safe** with short-lived access tokens, refresh tokens, trusted
  devices, session revocation and per-app sign-out.
- **Recover accounts** through self-service flows for forgotten passwords, lost
  passkeys and lost authenticator devices.
- **Add a second factor** with authenticator codes, and manage connected apps the
  person has granted access to.
- **Register your own apps** in AIDC, the developer console, to get a client ID,
  redirect URIs and credentials for each environment.

**What it is not**

- Not a font service and not a deployment platform.
- Not a drop-in replacement for a framework's own session cookie: the SDKs hand you
  tokens, and your app decides how to keep them.

**Where to start**

| If you want to | Go to |
| --- | --- |
| Understand the identity model | [Ace ID](/projects/ace-id) |
| Register an app and get credentials | [AIDC](/projects/aidc) |
| Add sign-in to a web app | [Ace ID SDK for React](/projects/ace-id-sdk-react) |
| Add sign-in on a phone | [Android](/projects/ace-id-sdk-android) · [iOS](/projects/ace-id-sdk-ios) |
| Sign in from a terminal | [Ace ID CLI](/projects/aid-cli) |
| Verify tokens on your server | [Server SDK](/projects/ace-id-sdk-server) |

## Welcome, and wherefore begin?

This is the home of The Ace Base guides. Here you can learn what each project does, how to use it, and where to find the details that matter.

You will find **Ace ID** for identity and sign-in, **AIDC** for managing connected apps, **Ace ID SDK** for adding sign-in to your own app, and **Ace ID CLI** for working from your terminal.

## What is within these pages?

- **Ace ID:** IDs, sign-in, OpenID Connect, passkeys, MFA, sessions, and ID settings.
- **AIDC:** app setup, OAuth and OIDC clients, redirect addresses, credentials, and activity.
- **Ace ID SDK:** guides for JavaScript, TypeScript, React, servers, Android, and iOS.
- **Ace ID CLI:** installation, sign-in, app management, and terminal commands.
- **About:** who we are, what we build, and the principles behind the work.

## Frequently asked questions

### What is The Ace Base?

The Ace Base is an independent technology organization launched on 31 July 2025 and based in India. It builds Ace ID, AIDC, the Ace ID SDK and CLI, and Typace. The organization is self-funded and is not yet a registered legal entity. Read the [About page](/about) for the company overview.

### What is Ace ID?

Ace ID is an OpenID Connect identity provider from The Ace Base. It provides sign-in and account features including passkeys, multi-factor authentication, session management and connected-application security. Start with the [Ace ID guide](/projects/ace-id).

### What is AIDC?

AIDC means Ace Identity Developer Console. Developers use it to register applications and manage the OAuth 2.0 and OpenID Connect settings used with Ace ID. See the [AIDC guide](/projects/aidc).

### Where can I find SDKs and CLI installation instructions?

The [Ace ID SDK documentation](/projects/ace-id-sdk) covers supported client and server platforms. The [Ace ID CLI guide](/projects/aid-cli) covers installation and command-line usage.

### How can I use these docs with an AI assistant?

Use [llms.txt](https://docs.ace-base.cc/llms.txt) for a linked index, [llms-full.txt](https://docs.ace-base.cc/llms-full.txt) for the full documentation, or the read-only [Ace Docs MCP server](https://docs.ace-base.cc/for-ai-tools#mcp-server) at `https://docs.ace-base.cc/mcp`.

## Choose thy starting point

New to Ace ID? Begin with the [identity guide](/projects/ace-id). Setting up an app? Visit [AIDC](/projects/aidc), then choose the right [SDK guide](/projects/ace-id-sdk).

Fear not if a page feels technical: examples are marked as examples, and each guide aims to explain the steps in plain words. When a public service or package can give a better answer, we point thee there.

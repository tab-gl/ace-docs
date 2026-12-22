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
  - title: "Typace"
    details: "Find fonts and bring them to your websites and apps."
    link: /projects/typace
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

- Not a font service (that is Typace) and not a deployment platform.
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

You will find **Ace ID** for identity and sign-in, **AIDC** for managing connected apps, **Ace ID SDK** for adding sign-in to your own app, **Typace** for web fonts, and **Ace ID CLI** for working from your terminal.

## What is within these pages?

- **Ace ID:** IDs, sign-in, OpenID Connect, passkeys, MFA, sessions, and ID settings.
- **AIDC:** app setup, OAuth and OIDC clients, redirect addresses, credentials, and activity.
- **Ace ID SDK:** guides for JavaScript, TypeScript, React, servers, Android, and iOS.
- **Typace:** font search, the CDN, API guides, and examples.
- **Ace ID CLI:** installation, sign-in, app management, and terminal commands.
- **About:** who we are, what we build, and the principles behind the work.

## Choose thy starting point

New to Ace ID? Begin with the [identity guide](/projects/ace-id). Setting up an app? Visit [AIDC](/projects/aidc), then choose the right [SDK guide](/projects/ace-id-sdk). Looking for fonts? [Typace](/projects/typace) is your path.

Fear not if a page feels technical: examples are marked as examples, and each guide aims to explain the steps in plain words. When a public service or package can give a better answer, we point thee there.

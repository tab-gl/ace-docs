---
title: "Projects"
description: "Explore The Ace Base developer tools and software, including Ace ID, AIDC, Ace ID SDK, Typace, and Ace ID CLI."
---

# Projects

Explore the software and developer tools built by The Ace Base. Each project has its own purpose, features, and documentation.

## Ace ID

### Identity provider and account security

Ace ID is The Ace Base identity service. It provides account authentication, an OpenID Connect provider for connected applications, account profile management, passkeys, authenticator MFA, trusted devices, session controls, QR login approval, and email/account recovery features.

- **Documentation:** [/projects/ace-id](/projects/ace-id)
- **Identity service:** https://identity.ace-base.cc
- **Source code:** [GitHub](https://github.com/aceyash-dev/ace-id)
- **Status:** Active; see the feature and verification notes in the provider guide.

## AIDC

### Manage applications connected to Ace ID

AIDC (Ace Identity Developer Console) is the browser-based console for managing applications connected to Ace ID. Configure OAuth and OpenID Connect clients, redirect URIs, credentials, application branding, activity, and operational health.

- **Documentation:** [/projects/aidc](/projects/aidc)
- **Console:** https://console.ace-base.cc
- **Source code:** [GitHub](https://github.com/tab-gl/AIDC)
- **Identity service:** https://identity.ace-base.cc
- **Status:** Active

## Typace

### Find and use fonts on the web

Typace helps you discover fonts and use them in websites and apps. You can preview fonts and load them through the Typace CDN.

- **Website:** https://typace.ace-base.cc
- **Status:** Active

## Ace ID SDK

### Add Ace ID sign-in to your app

Ace ID SDK is a set of libraries that helps developers add Ace ID sign-in to web and mobile applications. It includes JavaScript, TypeScript, React, server-side, Android, and iOS support.

- **Documentation:** [/projects/ace-id-sdk](/projects/ace-id-sdk)
- **Source code:** [GitHub](https://github.com/tab-gl/aid-sdk)
- **Identity service:** https://identity.ace-base.cc
- **Status:** Active development

## Ace ID CLI

### Manage your Ace Identity apps from the terminal

Ace ID CLI is a developer tool that makes it easier to work with Ace Identity without doing everything through the web dashboard. You can sign in, manage your applications and OAuth clients, connect a local project, and sync settings using simple terminal commands.

It is built with Rust and comes with downloads for Windows, macOS, Linux, and Android through Termux. You do not need to install Rust or Node.js to use the ready-made downloads.

- **Documentation:** [/projects/aid-cli](/projects/aid-cli)
- **Source code:** [GitHub](https://github.com/tab-gl/aid-cli/tree/v2-rust)
- **Downloads:** [Version 2.0.0](https://github.com/tab-gl/aid-cli/releases/tag/v2.0.0)
- **Status:** Version 2.0.0 released

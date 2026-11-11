---
title: "Ace ID SDK API"
description: "API and platform reference for the Ace ID SDK packages."
---

# Ace ID SDK API

This page summarizes the public entry points and links to the detailed platform guides maintained with the SDK source.

## JavaScript / TypeScript

Install with:

```bash
npm install ace-id-sdk
```

Main client:

```ts
import { AID } from "ace-id-sdk";
```

The client supports sign-in and callback handling, session state subscriptions, current-session access, token refresh, logout, profile retrieval, configuration validation, and diagnostics.

See the [complete API reference in the SDK repository](https://github.com/aceyash-dev/ace-id-sdk/blob/main/ACE-DOCS/API.md).

## React

The React adapter provides provider and hook-based access to authentication state.

See the [React integration guide](https://github.com/aceyash-dev/ace-id-sdk/blob/main/ACE-DOCS/REACT.md).

## Server and SSR

Server helpers are intended for trusted server runtimes. They include sealed cookie/session support and must not be exposed to browser bundles.

See the [server and SSR guide](https://github.com/aceyash-dev/ace-id-sdk/blob/main/ACE-DOCS/SERVER.md).

## Android

The Android SDK provides Kotlin APIs and Java-compatible entry points, session-state handling, network policy, and optional biometric session unlock.

See the [Android integration guide](https://github.com/aceyash-dev/ace-id-sdk/blob/main/ACE-DOCS/ANDROID.md).

## Errors and migration

- [Error codes and troubleshooting](https://github.com/aceyash-dev/ace-id-sdk/blob/main/ACE-DOCS/ERRORS.md)
- [Migration to 0.2.4](https://github.com/aceyash-dev/ace-id-sdk/blob/main/ACE-DOCS/MIGRATION-0.2.4.md)

## Source and releases

- [GitHub repository](https://github.com/aceyash-dev/ace-id-sdk)
- [npm package](https://www.npmjs.com/package/ace-id-sdk)

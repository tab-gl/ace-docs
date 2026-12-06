---
title: "JavaScript / TypeScript"
description: "Install and configure the Ace ID SDK for JavaScript and TypeScript."
---

# JavaScript / TypeScript

## Install

```bash
npm install ace-id-sdk
```

## Configure the client

```ts
import { AID } from "ace-id-sdk";

const aid = new AID({
  issuer: "https://identity.ace-base.cc",
  clientId: "your-public-client-id",
  redirectUri: "https://app.example.com/callback"
});

await aid.signIn();
```

Register the callback URI with the identity provider. Handle the returned authorization response on that route:

```ts
const session = await aid.handleCallback();
console.log(session.user);
```

## Session lifecycle

The client exposes session-state subscriptions, current-session access, token refresh, logout, and user-profile retrieval. Use `onAuthStateChange` to react to authentication state transitions and unsubscribe when the consumer is disposed.

## Security notes

Use a public client ID in browser code. Never embed a client secret in a frontend bundle. Keep server-only helpers in trusted server runtimes.

**Full reference:** [SDK API source](https://github.com/aceyash-dev/ace-id-sdk/blob/main/ACE-DOCS/API.md).

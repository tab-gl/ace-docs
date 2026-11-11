---
title: "React"
description: "Integrate Ace ID authentication into React applications."
---

# React

The React adapter provides a provider and hooks for consuming the SDK's authentication state from components.

Install the SDK:

```bash
npm install ace-id-sdk
```

Use the React adapter from the package's React entry point and place its provider above components that need authentication state. Consume the current user and session through the supplied hooks rather than creating a separate client for every component.

Keep sign-in and callback handling in your application's route flow. The SDK returns control to the host application after processing the callback; your router remains responsible for navigation.

**Detailed integration guide:** [REACT.md](https://github.com/aceyash-dev/ace-id-sdk/blob/main/ACE-DOCS/REACT.md).

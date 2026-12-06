---
title: "Migration"
description: "Migration notes for Ace ID SDK version 0.2.4."
---

# Migration

This page tracks migration guidance for the SDK's 0.2.4 release.

Before upgrading:

- Review the changed session-state and callback behavior.
- Validate redirect URI configuration and PKCE handling.
- Check React and server adapter imports against the package entry points.
- Re-run application tests for sign-in, callback, refresh, logout, and expired sessions.
- Keep server-only helpers out of browser bundles.

**Full migration notes:** [MIGRATION-0.2.4.md](https://github.com/aceyash-dev/ace-id-sdk/blob/main/ACE-DOCS/MIGRATION-0.2.4.md).

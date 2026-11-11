---
title: "Server / SSR"
description: "Use Ace ID server helpers safely in trusted server runtimes."
---

# Server / SSR

Use the server entry point only in trusted server runtimes. It is not a browser package and must never be included in client-side bundles.

Server helpers support server-side session handling and sealed cookie storage. Protect cookie keys as secrets, use HTTPS in production, and configure cookie scope and lifetime deliberately.

Do not trust client-supplied identity or authorization claims for sensitive operations. Verify the session on the server and enforce authorization close to the protected resource.

**Detailed guide:** [SERVER.md](https://github.com/aceyash-dev/ace-id-sdk/blob/main/ACE-DOCS/SERVER.md).

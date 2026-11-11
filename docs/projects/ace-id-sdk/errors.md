---
title: "Errors & Troubleshooting"
description: "Diagnose common Ace ID SDK configuration and authentication errors."
---

# Errors & Troubleshooting

Start with configuration validation and inspect the structured error code rather than relying on message text.

## Common checks

1. Confirm the issuer URL is the exact issuer configured for the client.
2. Confirm the redirect URI matches the registered URI, including its path.
3. Verify the PKCE flow completes on the registered callback route.
4. Check device or server clock accuracy when validating token timestamps.
5. Ensure server-only APIs and secrets are not included in browser bundles.

The SDK redacts tokens, authorization codes, secrets, nonces, and JWT-shaped strings from diagnostic logging. Avoid adding raw credentials to application logs.

**Error reference:** [ERRORS.md](https://github.com/aceyash-dev/ace-id-sdk/blob/main/ACE-DOCS/ERRORS.md).

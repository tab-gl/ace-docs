---
title: "Ace Docs MCP Server"
description: "Connect an AI client to Ace Base documentation with the read-only local MCP server over stdio or Streamable HTTP."
---

# Ace Docs MCP Server

`ace-docs-mcp` exposes The Ace Base documentation to MCP-compatible AI clients. It is read-only, loads Markdown from `docs/` at startup, makes no outbound network calls, and requires no API key or account.

**The documentation site does not provide a hosted remote MCP endpoint.** Run the server on your own machine and connect your client to the local process or local HTTP listener.

## Available tools

| Tool | Input | Output |
| --- | --- | --- |
| `list_docs` | None | Page titles, paths, URLs and descriptions |
| `get_doc` | `path` | Raw Markdown for one documentation page |
| `search_docs` | `query`, optional `limit` (1–20, default 5) | Best matching pages with URLs and snippets |

## Run with stdio

From a checkout of the `tab-gl/ace-docs` repository:

```bash
cd mcp/ace-docs-mcp
npm ci
npm start
```

Configure your MCP client to launch `node` with the repository's `mcp/ace-docs-mcp/src/index.js` entry point. For Claude Code, add an `ace-docs` server entry to the project's `.mcp.json` using the `stdio` transport.

## Run over local HTTP

```bash
cd mcp/ace-docs-mcp
npm ci
npm run start:http
```

The default local endpoint is `http://127.0.0.1:3000/mcp`. Set `PORT` and `HOST` to change the listener. The server also exposes `GET /healthz` for a local health check. HTTP requests are stateless and limited to 1 MB.

## Security and data handling

- Read-only access to the public documentation corpus.
- No API key, login, database or persistent server-side session.
- The documentation corpus is loaded once at startup; restart the process after updating the checkout.
- The server does not make outbound network calls.

See [AI tools and documentation formats](/for-ai-tools) for `llms.txt`, Markdown pages and Ask TAB.

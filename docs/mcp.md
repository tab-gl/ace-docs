---
title: "Ace Docs MCP Server"
description: "Run the read-only Ace Base documentation MCP server locally with stdio or Streamable HTTP, and connect compatible AI clients."
---

# Ace Docs MCP Server

The `ace-docs-mcp` package exposes this repository's Markdown documentation to MCP-compatible clients. At startup, it reads the documentation files from disk, builds an in-memory page collection and search index, then makes three read-only tools available to an AI client.

The server does not query the production documentation website for each request, use a database, require an API key, or make outbound network calls. Its documentation snapshot and search index are created once at process startup. Restart the process after changing Markdown files.

**The documentation website does not host an MCP service at `docs.ace-base.cc/mcp`.** Run the package on a machine you control and connect your AI client to that local process or HTTP listener.

## Tools

| Tool | Arguments | Behaviour |
| --- | --- | --- |
| `list_docs` | None | Lists loaded pages with their title, relative documentation path, public URL and frontmatter description when present. |
| `get_doc` | `path` | Returns the Markdown body for one page. Accepts a path such as `projects/aidc`, a path ending in `.md`, or a documentation URL. |
| `search_docs` | `query`, optional `limit` | Searches page titles, descriptions and Markdown bodies. Returns ranked pages with their paths, URLs and short excerpts. |

Search is powered by MiniSearch. Titles are weighted more heavily than descriptions, and descriptions more heavily than body text. Prefix and fuzzy matching are enabled to help with partial terms and minor spelling differences. The optional result limit must be an integer from 1 to 20 and defaults to 5. Queries must contain 1–200 characters.

All three tools are registered with read-only annotations. An unknown page produces a tool error that points the caller to `list_docs`; a query with no matches returns a plain-text no-results response.

## Requirements and installation

- Node.js 18 or newer.
- npm.
- A checkout of the `tab-gl/ace-docs` repository.

The MCP package is private to this repository and is not published as a standalone npm package. From the repository root:

```bash
cd mcp/ace-docs-mcp
npm ci
```

The committed lockfile makes `npm ci` the reproducible dependency-installation path.

## stdio transport

stdio is intended for desktop AI clients that launch a local process and communicate with it over standard input and output.

The package starts this transport with:

```bash
cd mcp/ace-docs-mcp
npm start
```

The `start` script runs `node src/index.js`. Normally, configure the MCP client to launch the process; starting it manually in a separate terminal does not automatically connect it to the client.

For Claude Code, add an entry to the project's `.mcp.json`. This example assumes the client starts in the repository root:

```json
{
  "mcpServers": {
    "ace-docs": {
      "command": "node",
      "args": ["mcp/ace-docs-mcp/src/index.js"]
    }
  }
}
```

If the client's working directory is different, use the absolute path to `src/index.js` or configure the client's working directory accordingly.

## Streamable HTTP transport

Use HTTP when your MCP client connects to a URL rather than launching a local process.

```bash
cd mcp/ace-docs-mcp
npm ci
npm run start:http
```

The server listens on port `3000` by default. The default bind host is `0.0.0.0`, which listens on all network interfaces. A client running on the same machine can connect to:

```text
http://127.0.0.1:3000/mcp
```

For local-only access, explicitly bind the listener to loopback.

Linux, macOS and Termux:

```bash
HOST=127.0.0.1 PORT=3000 npm run start:http
```

PowerShell:

```powershell
$env:HOST = "127.0.0.1"
$env:PORT = "3000"
npm run start:http
```

The HTTP handler supports:

- `GET /mcp`: returns endpoint discovery metadata and the available tool names. This is an informational response, not an MCP tool invocation.
- `POST /mcp`: handles Streamable HTTP MCP requests.
- `OPTIONS`: handles CORS preflight requests.
- `GET /healthz`: returns a JSON health response with the number of Markdown pages loaded.

The transport is stateless. Each request gets a fresh MCP server and transport; no MCP session is retained between requests. The health response has this shape:

```json
{"status":"ok","pages":42}
```

The page count reflects the corpus loaded at startup. Request bodies are limited to 1 MiB. Oversized bodies receive HTTP 413, while malformed JSON receives HTTP 400.

### HTTP security

The HTTP server has no authentication and sends permissive CORS headers for browser clients. This is appropriate for a local documentation helper, not an internet-facing service. Keep the listener bound to `127.0.0.1` for local use. Do not expose the default all-interface listener directly to an untrusted network.

## Documentation loading and refresh

By default, the server reads Markdown from the repository's `docs/` directory. Set `ACE_DOCS_DIR` to load another documentation directory:

```bash
ACE_DOCS_DIR=/absolute/path/to/docs npm start
```

The loader walks Markdown files recursively. It ignores hidden directories and the `.vitepress`, `public`, `node_modules` and `dist` directories. A page's title and description come from YAML frontmatter when available; otherwise, the loader falls back to the first H1 and then the relative file path. Public page URLs are derived from each Markdown file's relative path.

The page collection and search index are built once at startup. Editing a Markdown file while the process is running does not update the running server; restart it to load the new content.

## Tests

Run the test suite from `mcp/ace-docs-mcp`:

```bash
npm test
```

The Node test suite covers frontmatter parsing, page IDs and URL normalization, Markdown discovery and excluded directories, title-aware search, invalid page references, and real MCP client interactions over both transports. The transport integration tests inspect the registered tools and read-only annotations, retrieve a documentation page, execute a search, and check HTTP health, discovery and not-found responses.

See [AI tools and documentation formats](/for-ai-tools) for the other ways to consume the documentation: `llms.txt`, `llms-full.txt`, individual Markdown pages and Ask TAB.

## Frequently asked questions

### Is there a hosted MCP server for the documentation?

No. `docs.ace-base.cc` does not host an MCP endpoint; run `ace-docs-mcp` from the repository on a machine you control and connect your client to that process or its HTTP listener.

### Which tools does the Ace Docs MCP server provide?

Three read-only tools: `list_docs`, `get_doc` and `search_docs`. Search ranks titles above descriptions and descriptions above body text, with prefix and fuzzy matching.

### Does the Ace Docs MCP server need an API key?

No. It reads the Markdown files from disk at startup, makes no outbound network calls and needs no credentials.

### Which transports does it support?

stdio, for clients that launch a local process, and Streamable HTTP on a local port (default 3000) for clients that connect to a URL.

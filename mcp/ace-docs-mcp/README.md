# ace-docs-mcp

A read-only Model Context Protocol (MCP) server for The Ace Base documentation. It loads Markdown files from the repository's `docs/` directory, builds an in-memory MiniSearch index and exposes three tools to AI clients. It reads local files at startup; it does not require a database, API key or authentication and makes no outbound network calls.

Requires Node.js 18 or newer. This package is private to the repository and is not published to npm.

## Transports

- **stdio** (`src/index.js`): for clients that launch a local process. The `npm start` script starts this transport.
- **Streamable HTTP** (`src/http.js`): for clients that connect to an HTTP URL. The `npm run start:http` script starts this transport.

The HTTP server defaults to `HOST=0.0.0.0` and `PORT=3000`. It has no authentication and enables permissive CORS, so bind it to loopback for local-only use:

```bash
HOST=127.0.0.1 PORT=3000 npm run start:http
```

A local HTTP client connects to `http://127.0.0.1:3000/mcp`. Do not expose the unauthenticated listener directly to an untrusted network.

## Tools

| Tool | Input | Behaviour |
| --- | --- | --- |
| `list_docs` | None | Lists page titles, paths, public URLs and descriptions. |
| `get_doc` | `path` | Returns the Markdown body for a path such as `projects/aidc`, a `.md` path or a documentation URL. |
| `search_docs` | `query`, optional `limit` | Searches titles, descriptions and bodies. Returns ranked pages with URLs and excerpts. The limit is an integer from 1 to 20 and defaults to 5. |

Search weights titles above descriptions and descriptions above page bodies. Prefix and fuzzy matching are enabled.

## Install

From this directory:

```bash
npm ci
```

The committed lockfile makes `npm ci` the reproducible installation path.

## Run over stdio

```bash
npm start
```

Configure the MCP client to launch `node src/index.js` from this package directory. For example, a Claude Code configuration in the repository root can use:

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

Adjust the script path or set the client's working directory if the configuration is stored outside the repository root.

## Run over Streamable HTTP

```bash
npm run start:http
```

Environment variables:

| Variable | Default | Purpose |
| --- | --- | --- |
| `HOST` | `0.0.0.0` | Network interface on which the HTTP server listens. Use `127.0.0.1` for local-only access. |
| `PORT` | `3000` | HTTP listening port. |
| `ACE_DOCS_DIR` | Repository `docs/` directory | Alternate Markdown corpus directory. |

The HTTP handler supports:

- `GET /mcp` for endpoint discovery metadata and available tool names.
- `POST /mcp` for Streamable HTTP MCP requests.
- `OPTIONS` for CORS preflight.
- `GET /healthz` for a JSON health response containing the number of pages loaded.

Requests are stateless. Each request gets a fresh MCP server and transport; the handler does not retain an MCP session. Request bodies are limited to 1 MiB. Oversized bodies receive HTTP 413 and malformed JSON receives HTTP 400.

Quick check:

```bash
curl -s http://127.0.0.1:3000/healthz
curl -s http://127.0.0.1:3000/mcp
```

## Data loading and refresh

The server recursively loads Markdown files from `ACE_DOCS_DIR` or the repository's `docs/` directory. It skips hidden directories and the `.vitepress`, `public`, `node_modules` and `dist` directories. Frontmatter supplies each page's title and description when present; otherwise the loader falls back to the first H1 and then the relative page path.

The in-memory page list and search index are built once when the process starts. Restart the server after changing documentation files.

## Test

```bash
npm test
```

The Node test suite covers frontmatter parsing, page ID and URL normalization, directory exclusions, search indexing, invalid page references, and real MCP client interactions over both stdio and Streamable HTTP. It also checks the HTTP health endpoint, discovery response and not-found handling.

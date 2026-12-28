# ace-docs-mcp

Read-only MCP server for The Ace Base documentation. It reads the Markdown in `docs/` at startup. It needs no database, no API keys, and no authentication. It makes no outbound network calls.

Two transports are available:

- **Streamable HTTP** (`src/http.js`): `POST /mcp`, stateless, no auth, CORS enabled for browser clients.
- **stdio** (`src/index.js`): for local desktop clients.

## Tools

| Tool | Input | Output |
| --- | --- | --- |
| `list_docs` | none | Every page: title, path, URL, description |
| `get_doc` | `path`: `projects/aidc`, `projects/aidc.md`, or a docs URL | Raw Markdown of the page |
| `search_docs` | `query`, optional `limit` (1–20, default 5) | Best matches with URL and snippet (MiniSearch, fuzzy and prefix) |

## Run the HTTP server

```bash
cd mcp/ace-docs-mcp
npm ci
npm run start:http              # http://0.0.0.0:3000/mcp
PORT=8080 HOST=127.0.0.1 npm run start:http
```

- `GET /healthz` returns `{"status":"ok","pages":N}`.
- Environment: `PORT` (default 3000), `HOST` (default 0.0.0.0), `ACE_DOCS_DIR` (default `../../docs`).
- Requests are limited to 1 MB.

Quick check:

```bash
curl -s -X POST http://localhost:3000/mcp \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
```

## Connect a client

Local Streamable HTTP client config:

```json
{
  "mcpServers": {
    "ace-docs": {
      "type": "http",
      "url": "http://127.0.0.1:3000/mcp"
    }
  }
}
```

stdio (local, from a checkout) for Claude Code `.mcp.json`:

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

## Test

```bash
npm test
```

Covers the page loader, search, the stdio transport, and the HTTP transport end to end.

Docs are loaded once at startup, so restart the server after the docs change.

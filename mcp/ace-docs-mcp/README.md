# ace-docs-mcp

Read-only MCP server for The Ace Base documentation. It reads the Markdown files in `docs/` directly: no database, no API keys, no network calls.

## Tools

| Tool | Input | Output |
| --- | --- | --- |
| `list_docs` | none | Every page: title, path, URL, description |
| `get_doc` | `path` (`projects/aidc`, `projects/aidc.md`, or a docs URL) | Raw Markdown of the page |
| `search_docs` | `query`, optional `limit` (1–20, default 5) | Best matches with URL and snippet (MiniSearch, fuzzy + prefix) |

## Run

```bash
cd mcp/ace-docs-mcp
npm ci
npm start                       # stdio transport
ACE_DOCS_DIR=/path/to/docs npm start   # override docs folder
npm test
```

## Connect a client

Claude Code (`.mcp.json` in the project root):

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

Claude Desktop (`claude_desktop_config.json`): use the absolute path to `src/index.js`.

Docs are loaded once at startup, so restart the server after pulling changes.

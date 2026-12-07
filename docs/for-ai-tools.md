---
title: "AI tools and MCP server"
description: "The ace-docs MCP server URL is https://docs.ace-base.cc/mcp. Read The Ace Base docs with AI tools: MCP, llms.txt, llms-full.txt, per-page Markdown and Ask TAB."
---

# AI tools and MCP server

The ace-docs MCP server for The Ace Base documentation is at **https://docs.ace-base.cc/mcp**. It uses Streamable HTTP, needs no API key or login, and is read-only.

These docs are written for people and for AI tools. Pick the option that fits your setup.

| Option | Use it when | Where |
| --- | --- | --- |
| `llms.txt` | You want a short, linked index of the docs | [docs.ace-base.cc/llms.txt](https://docs.ace-base.cc/llms.txt) |
| `llms-full.txt` | You want the whole documentation in one file | [docs.ace-base.cc/llms-full.txt](https://docs.ace-base.cc/llms-full.txt) |
| Markdown per page | You want one page as source | Add `.md` to any page URL, for example [/projects/aidc.md](https://docs.ace-base.cc/projects/aidc.md) |
| Ask TAB | You want answers on the site, with links to sources | The button in the bottom-right corner of every page |
| ace-docs MCP server | Your AI client supports the Model Context Protocol | `https://docs.ace-base.cc/mcp`, see [MCP server](#mcp-server) below |

## Ask TAB

Ask TAB answers questions using only the text of these pages. Each answer links to the sections it used.

- **Docs-only mode** (default): Ask TAB quotes the best-matching sections. It doesn't generate text.
- **Model mode**: when the site is configured with a model provider, Ask TAB writes an answer from the retrieved sections and cites them by number.
- Questions are sent to the configured provider only when model mode is on. Don't include secrets in a question.
- Ask TAB only works in a browser on docs.ace-base.cc. It limits each visitor to 20 questions per 10 minutes.
- If the answer is missing, the docs don't cover it. Check the project page, or contact [hello@ace-base.cc](mailto:hello@ace-base.cc).

## MCP server

`ace-docs-mcp` gives an AI client read-only access to the documentation. It reads the Markdown in `docs/` and doesn't need an API key.

### Tools

| Tool | Input | Returns |
| --- | --- | --- |
| `list_docs` | none | Every page: title, path, URL, description |
| `get_doc` | `path`, such as `projects/aidc`, a path ending in `.md`, or a full docs URL | The raw Markdown of one page |
| `search_docs` | `query`, optional `limit` (1–20, default 5) | The best matches, with URL and a snippet |

### Run it locally (stdio)

Clone the repository, then run:

```bash
cd mcp/ace-docs-mcp
npm ci
npm start
```

Add it to a client that uses stdio. For Claude Code, put this in the project's `.mcp.json`:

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

### Run it over HTTP

The hosted MCP server is at `https://docs.ace-base.cc/mcp` (Streamable HTTP, stateless, no authentication, because the content is public). The same endpoint runs locally with `start:http`.

```bash
cd mcp/ace-docs-mcp
npm ci
npm run start:http
```

- Default address: `http://0.0.0.0:3000/mcp`. Set `PORT` and `HOST` to change it.
- Health check: `GET /healthz` returns the number of pages loaded.
- Requests are limited to 1 MB.
- Set `ACE_DOCS_DIR` to read a different copy of the docs.

Point an HTTP-capable client at your server's URL:

```json
{
  "mcpServers": {
    "ace-docs": {
      "type": "http",
      "url": "https://docs.ace-base.cc/mcp"
    }
  }
}
```

The docs are loaded once at startup, so restart the server after the docs change.

## Frequently asked questions

### What is the URL of the ace-docs MCP server?

It is `https://docs.ace-base.cc/mcp`. The endpoint uses Streamable HTTP, requires no authentication, and exposes three read-only tools: `list_docs`, `get_doc` and `search_docs`.

### Does the MCP server need an API key?

No. The documentation is public, so the MCP server is open. Run it locally with `npm run start:http` if you want a copy on your own machine.

### Where can AI assistants read the whole documentation?

Use [llms-full.txt](https://docs.ace-base.cc/llms-full.txt) for the complete documentation as one Markdown file, or [llms.txt](https://docs.ace-base.cc/llms.txt) for a short linked index. Every page is also available as Markdown by adding `.md` to its URL.

---
title: "AI tools and documentation formats"
description: "Choose how an AI client can read The Ace Base documentation: linked indexes, Markdown pages, Ask TAB or the local read-only MCP server."
---

# AI tools and documentation formats

The Ace Base documentation is available as regular web pages and Markdown source. An AI client can retrieve one page, load the complete corpus, ask the on-site assistant, or connect to a local read-only MCP server.

| Option | Best for | What it provides |
| --- | --- | --- |
| [`llms.txt`](https://docs.ace-base.cc/llms.txt) | Discovering the documentation | A compact index linking to the main project and reference pages. |
| [`llms-full.txt`](https://docs.ace-base.cc/llms-full.txt) | Loading the corpus in one request | The combined documentation in a single Markdown text file. |
| Markdown pages | Retrieving a focused source page | Append `.md` to a page URL, for example [AIDC Markdown](https://docs.ace-base.cc/projects/aidc.md). |
| Ask TAB | Asking questions while browsing | An on-site retrieval interface that links answers to the documentation sections it uses. |
| [Ace Docs MCP server](/mcp) | Integrating an MCP-compatible client | Three read-only tools for listing, retrieving and searching the local Markdown corpus. |

## Ask TAB

Ask TAB is embedded in the documentation website. It retrieves relevant sections from the published documentation and links answers to those sources.

- **Docs-only mode** is the default. It presents matching documentation sections without generating a new answer.
- **Model mode** is available when a model provider is configured for the site. It uses retrieved sections as context and cites the sections used.
- Questions are sent to the configured provider only when model mode is enabled. Do not include passwords, API keys or other secrets in a question.
- Ask TAB runs in the browser on `docs.ace-base.cc` and limits each visitor to 20 questions per 10-minute window.

Ask TAB is a retrieval interface for this documentation, not a guarantee that a feature is enabled in every deployment. If the docs do not cover a behaviour, check the relevant project page or contact [hello@ace-base.cc](mailto:hello@ace-base.cc).

## Ace Docs MCP server

The `ace-docs-mcp` package reads the repository's Markdown files locally, builds an in-memory search index and exposes three read-only tools:

- `list_docs` returns page titles, paths, public URLs and descriptions.
- `get_doc` returns the Markdown body for a page identified by path or documentation URL.
- `search_docs` searches titles, descriptions and page bodies, then returns ranked pages with short excerpts.

It supports **stdio**, for clients that launch a local process, and **Streamable HTTP**, for clients that connect to a local HTTP listener. The corpus is loaded at startup; restart the server after changing documentation files. Node.js 18 or newer is required.

There is no hosted MCP endpoint on `docs.ace-base.cc`. The HTTP transport has no authentication and permissive CORS headers. Its default bind host is `0.0.0.0`, so it listens on all network interfaces unless configured otherwise. For local use, set `HOST=127.0.0.1` and keep the listener off untrusted networks.

The [MCP server setup guide](/mcp) is the source of truth for installation, client configuration, environment variables, HTTP routes, request limits, security and test commands. Keeping those implementation details in one guide avoids conflicting copies as the server evolves.

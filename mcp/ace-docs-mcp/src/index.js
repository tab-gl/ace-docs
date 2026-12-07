#!/usr/bin/env node
import { fileURLToPath } from "node:url";
import path from "node:path";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { loadDocs, normalizePageRef } from "./docs.js";
import { buildIndex, snippetFor } from "./search.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const DOCS_DIR = process.env.ACE_DOCS_DIR
  ? path.resolve(process.env.ACE_DOCS_DIR)
  : path.resolve(here, "../../../docs");

const pages = await loadDocs(DOCS_DIR);
const byId = new Map(pages.map((p) => [p.id, p]));
const index = buildIndex(pages);

const text = (value) => ({ content: [{ type: "text", text: value }] });
const fail = (value) => ({ content: [{ type: "text", text: value }], isError: true });

const server = new McpServer({ name: "ace-docs", version: "1.0.0" });

server.registerTool(
  "list_docs",
  {
    title: "List documentation pages",
    description: "List every page of The Ace Base documentation with its path and URL.",
    inputSchema: {},
    annotations: { readOnlyHint: true, openWorldHint: false }
  },
  async () =>
    text(
      pages
        .map((p) => `- ${p.title} | path: ${p.id || "/"} | url: ${p.url}${p.description ? ` | ${p.description}` : ""}`)
        .join("\n")
    )
);

server.registerTool(
  "get_doc",
  {
    title: "Get documentation page",
    description:
      "Return the raw Markdown source of one documentation page. Accepts a path such as 'projects/ace-id-sdk-react', a path with .md, or a full docs URL.",
    inputSchema: {
      path: z.string().min(1).describe("Page path, e.g. projects/aidc, or a docs.ace-base.cc URL")
    },
    annotations: { readOnlyHint: true, openWorldHint: false }
  },
  async ({ path: ref }) => {
    const page = byId.get(normalizePageRef(ref));
    if (!page) return fail(`No documentation page matches "${ref}". Use list_docs to see valid paths.`);
    return text(page.body.trim() ? `<!-- ${page.url} -->\n${page.body}` : "");
  }
);

server.registerTool(
  "search_docs",
  {
    title: "Search documentation",
    description: "Full-text search across The Ace Base documentation. Returns the best matching pages with a snippet.",
    inputSchema: {
      query: z.string().min(1).max(200).describe("Search terms"),
      limit: z.number().int().min(1).max(20).optional().describe("Maximum results (default 5)")
    },
    annotations: { readOnlyHint: true, openWorldHint: false }
  },
  async ({ query, limit = 5 }) => {
    const hits = index.search(query).slice(0, limit);
    if (hits.length === 0) return text(`No documentation matches "${query}".`);
    return text(
      hits
        .map((hit) => {
          const page = byId.get(hit.id);
          return `### ${page.title}\npath: ${page.id || "/"} | url: ${page.url}\n${snippetFor(page.body, query)}`;
        })
        .join("\n\n")
    );
  }
);

await server.connect(new StdioServerTransport());

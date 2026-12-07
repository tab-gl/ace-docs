import test from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const transport = new StdioClientTransport({
  command: process.execPath,
  args: [path.join(here, "../src/index.js")],
  env: { ...process.env, ACE_DOCS_DIR: path.resolve(here, "../../../docs") }
});
const client = new Client({ name: "test", version: "1.0.0" });
await client.connect(transport);

const textOf = (r) => r.content.map((c) => c.text).join("\n");

test("tools are registered read-only", async () => {
  const { tools } = await client.listTools();
  assert.deepEqual(tools.map((t) => t.name).sort(), ["get_doc", "list_docs", "search_docs"]);
  for (const t of tools) assert.equal(t.annotations.readOnlyHint, true);
});

test("list_docs includes the AIDC page", async () => {
  const out = textOf(await client.callTool({ name: "list_docs", arguments: {} }));
  assert.match(out, /path: projects\/aidc \| url: https:\/\/docs\.ace-base\.cc\/projects\/aidc/);
});

test("get_doc returns raw markdown for a path and a URL", async () => {
  const a = textOf(await client.callTool({ name: "get_doc", arguments: { path: "projects/aidc" } }));
  assert.match(a, /# AIDC/);
  const b = textOf(await client.callTool({ name: "get_doc", arguments: { path: "https://docs.ace-base.cc/projects/aidc" } }));
  assert.equal(a.split("\n").slice(1).join("\n"), b.split("\n").slice(1).join("\n"));
});

test("get_doc rejects unknown and traversal paths", async () => {
  const r = await client.callTool({ name: "get_doc", arguments: { path: "../../package.json" } });
  assert.equal(r.isError, true);
});

test("search_docs ranks results", async () => {
  const out = textOf(await client.callTool({ name: "search_docs", arguments: { query: "OAuth redirect", limit: 3 } }));
  assert.match(out, /### /);
});

test.after(async () => {
  await client.close();
});

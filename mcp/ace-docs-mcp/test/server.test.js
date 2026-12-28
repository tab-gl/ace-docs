import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const docsDir = path.resolve(here, "../../../docs");
const env = { ...process.env, ACE_DOCS_DIR: docsDir };
const textOf = (r) => r.content.map((c) => c.text).join("\n");

async function exercise(client) {
  const { tools } = await client.listTools();
  assert.deepEqual(tools.map((t) => t.name).sort(), ["get_doc", "list_docs", "search_docs"]);
  for (const t of tools) assert.equal(t.annotations.readOnlyHint, true);

  assert.match(textOf(await client.callTool({ name: "list_docs", arguments: {} })), /url: https:\/\/docs\.ace-base\.cc\/projects\/aidc/);

  const a = textOf(await client.callTool({ name: "get_doc", arguments: { path: "projects/aidc" } }));
  assert.match(a, /# AIDC/);
  const b = textOf(await client.callTool({ name: "get_doc", arguments: { path: "https://docs.ace-base.cc/projects/aidc" } }));
  assert.equal(a.split("\n").slice(1).join("\n"), b.split("\n").slice(1).join("\n"));

  assert.equal((await client.callTool({ name: "get_doc", arguments: { path: "../../package.json" } })).isError, true);
  assert.match(textOf(await client.callTool({ name: "search_docs", arguments: { query: "OAuth redirect", limit: 3 } })), /### /);
}

test("stdio transport", async () => {
  const transport = new StdioClientTransport({ command: process.execPath, args: [path.join(here, "../src/index.js")], env });
  const client = new Client({ name: "test", version: "1.0.0" });
  await client.connect(transport);
  try {
    await exercise(client);
  } finally {
    await client.close();
  }
});

test("Streamable HTTP transport, no auth", async () => {
  const port = 39000 + Math.floor(Math.random() * 1000);
  const proc = spawn(process.execPath, [path.join(here, "../src/http.js")], { env: { ...env, PORT: String(port), HOST: "127.0.0.1" }, stdio: ["ignore", "ignore", "pipe"] });
  try {
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error("server did not start")), 10000);
      proc.stderr.on("data", (d) => {
        if (String(d).includes("listening")) { clearTimeout(timer); resolve(); }
      });
    });
    const health = await fetch(`http://127.0.0.1:${port}/healthz`);
    assert.equal(health.status, 200);

    const discovery = await fetch(`http://127.0.0.1:${port}/mcp`);
    assert.equal(discovery.status, 200);
    assert.deepEqual(await discovery.json(), {
      name: "ace-docs-mcp",
      transport: "Streamable HTTP",
      endpoint: "/mcp",
      method: "POST",
      authentication: "none",
      access: "read-only",
      tools: ["list_docs", "get_doc", "search_docs"]
    });

    const client = new Client({ name: "test", version: "1.0.0" });
    await client.connect(new StreamableHTTPClientTransport(new URL(`http://127.0.0.1:${port}/mcp`)));
    try {
      await exercise(client);
    } finally {
      await client.close();
    }

    const notFound = await fetch(`http://127.0.0.1:${port}/nope`);
    assert.equal(notFound.status, 404);
  } finally {
    proc.kill();
  }
});

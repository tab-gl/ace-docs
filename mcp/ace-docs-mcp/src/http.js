#!/usr/bin/env node
import { createServer } from "node:http";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { loadCorpus } from "./config.js";
import { createMcpServer } from "./server.js";

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || "0.0.0.0";
const MAX_BODY_BYTES = 1024 * 1024;
const MCP_PATH = "/mcp";

const corpus = await loadCorpus();

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept, mcp-protocol-version, mcp-session-id",
  "Access-Control-Expose-Headers": "mcp-session-id"
};

function sendJson(res, status, body) {
  res.writeHead(status, { "Content-Type": "application/json", ...CORS_HEADERS });
  res.end(JSON.stringify(body));
}

async function readJsonBody(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) throw Object.assign(new Error("Payload too large"), { status: 413 });
    chunks.push(chunk);
  }
  if (chunks.length === 0) return undefined;
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw Object.assign(new Error("Invalid JSON"), { status: 400 });
  }
}

// Stateless: every request gets a fresh server and transport. No sessions, no auth.
async function handleMcp(req, res) {
  const body = req.method === "POST" ? await readJsonBody(req) : undefined;
  const server = createMcpServer(corpus);
  const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
  res.on("close", () => {
    transport.close();
    server.close();
  });
  await server.connect(transport);
  await transport.handleRequest(req, res, body);
}

const httpServer = createServer(async (req, res) => {
  const url = new URL(req.url || "/", "http://localhost");

  if (req.method === "OPTIONS") {
    res.writeHead(204, CORS_HEADERS);
    return res.end();
  }
  if (url.pathname === "/healthz") {
    return sendJson(res, 200, { status: "ok", pages: corpus.pages.length });
  }
  if (url.pathname !== MCP_PATH) {
    return sendJson(res, 404, { error: "Not found. MCP endpoint is /mcp" });
  }

  try {
    await handleMcp(req, res);
  } catch (error) {
    const status = error.status || 500;
    if (!res.headersSent) {
      sendJson(res, status, {
        jsonrpc: "2.0",
        error: { code: status === 500 ? -32603 : -32700, message: status === 500 ? "Internal server error" : error.message },
        id: null
      });
    }
  }
});

httpServer.listen(PORT, HOST, () => {
  console.error(`ace-docs MCP (Streamable HTTP) listening on http://${HOST}:${PORT}${MCP_PATH}`);
});

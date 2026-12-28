import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { createMcpServer } from "./server.js";

export const MAX_BODY_BYTES = 1024 * 1024;

export const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept, mcp-protocol-version, mcp-session-id",
  "Access-Control-Expose-Headers": "mcp-session-id"
};

export function sendJson(res, status, body) {
  res.writeHead(status, { "Content-Type": "application/json", ...CORS_HEADERS });
  res.end(JSON.stringify(body));
}

export async function readJsonBody(req) {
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

/**
 * Stateless Streamable HTTP handler. Every request gets a fresh server and
 * transport, so there are no sessions and no shared state between requests.
 * Works in a Node http server and as a Vercel Node function.
 */
export function createHttpHandler(corpus) {
  return async function handle(req, res) {
    const url = new URL(req.url || "/", "http://localhost");

    if (req.method === "OPTIONS") {
      res.writeHead(204, CORS_HEADERS);
      return res.end();
    }
    if (req.method === "GET" && url.pathname.endsWith("/mcp")) {
      return sendJson(res, 200, {
        name: "ace-docs-mcp",
        transport: "Streamable HTTP",
        endpoint: "/mcp",
        method: "POST",
        authentication: "none",
        access: "read-only",
        tools: ["list_docs", "get_doc", "search_docs"]
      });
    }
    if (url.pathname.endsWith("/healthz")) {
      return sendJson(res, 200, { status: "ok", pages: corpus.pages.length });
    }
    if (!/\/mcp$/.test(url.pathname)) {
      return sendJson(res, 404, { error: "Not found. MCP endpoint is /mcp" });
    }

    try {
      const body = req.method === "POST" ? await readJsonBody(req) : undefined;
      const server = createMcpServer(corpus);
      const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
      res.on("close", () => {
        transport.close();
        server.close();
      });
      await server.connect(transport);
      await transport.handleRequest(req, res, body);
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
  };
}

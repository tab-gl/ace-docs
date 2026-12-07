#!/usr/bin/env node
import { createServer } from "node:http";
import { loadCorpus } from "./config.js";
import { createHttpHandler } from "./handler.js";

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || "0.0.0.0";

const corpus = await loadCorpus();
const handle = createHttpHandler(corpus);

createServer((req, res) => {
  handle(req, res);
}).listen(PORT, HOST, () => {
  console.error(`ace-docs MCP (Streamable HTTP) listening on http://${HOST}:${PORT}/mcp`);
});

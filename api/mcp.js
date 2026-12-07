/**
 * Stable MCP endpoint: https://docs.ace-base.cc/mcp (rewritten to this function).
 * Stateless Streamable HTTP, read-only, no authentication: the docs are public.
 */
import { loadCorpus } from "../mcp/ace-docs-mcp/src/config.js";
import { createHttpHandler } from "../mcp/ace-docs-mcp/src/handler.js";

export const config = { maxDuration: 30 };

let handlerPromise = null;

function getHandler() {
  handlerPromise ??= loadCorpus().then((corpus) => createHttpHandler(corpus)).catch((error) => {
    handlerPromise = null;
    throw error;
  });
  return handlerPromise;
}

export default async function mcp(req, res) {
  const handle = await getHandler();
  return handle(req, res);
}

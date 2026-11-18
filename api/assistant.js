/**
 * POST /api/assistant
 *
 * Grounded, streaming answers about ACE-DOCS. The flow is:
 *   question -> BM25 over the static documentation index -> prompt -> stream.
 *
 * Environment (all optional; with no keys the assistant runs in docs-only mode):
 *   ACE_ASSISTANT_PROVIDER   openai | anthropic | gemini | extractive | auto
 *   ACE_ASSISTANT_MODEL      model name for the chosen provider
 *   ACE_ASSISTANT_BASE_URL   OpenAI-compatible base URL (Groq, OpenRouter, Ollama, ...)
 *   ACE_ASSISTANT_API_KEY    key for the chosen provider
 *   ACE_ASSISTANT_MAX_TOKENS default 800
 *   ACE_ASSISTANT_DISABLED   set to "1" to switch the widget off server-side
 */
import { readFile } from "node:fs/promises";
import path from "node:path";

import { createProvider } from "./_lib/providers.js";
import { createSearchIndex, search, toSources, buildContext } from "./_lib/retrieval.js";
import { buildSystemPrompt, normalizeHistory, normalizeQuestion, isAllowedOrigin } from "./_lib/prompt.js";
import { createRateLimiter, clientKey } from "./_lib/rate-limit.js";

export const config = { maxDuration: 30 };

const MAX_BODY_BYTES = 32 * 1024;
const limiter = createRateLimiter({ limit: 20, windowMs: 10 * 60 * 1000 });

let indexPromise = null;

async function readIndexFromDisk() {
  const candidates = [
    path.join(process.cwd(), "docs", "public", "assistant-index.json"),
    path.join(process.cwd(), "assistant-index.json")
  ];
  for (const candidate of candidates) {
    try {
      return JSON.parse(await readFile(candidate, "utf8"));
    } catch {
      /* try the next location */
    }
  }
  return null;
}

async function fetchIndex(req) {
  const proto = String(req.headers["x-forwarded-proto"] || "https").split(",")[0].trim();
  const host = String(req.headers["x-forwarded-host"] || req.headers.host || "").split(",")[0].trim();
  if (!host) throw new Error("assistant index unavailable");
  const response = await fetch(`${proto}://${host}/assistant-index.json`);
  if (!response.ok) throw new Error(`assistant index unavailable (${response.status})`);
  return response.json();
}

async function loadIndex(req) {
  if (!indexPromise) {
    indexPromise = (async () => {
      const raw = (await readIndexFromDisk()) || (await fetchIndex(req));
      if (!raw || !Array.isArray(raw.chunks) || !raw.chunks.length) {
        throw new Error("assistant index is empty");
      }
      return { raw, search: createSearchIndex(raw.chunks) };
    })().catch((error) => {
      indexPromise = null;
      throw error;
    });
  }
  return indexPromise;
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject(Object.assign(new Error("payload too large"), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      if (!chunks.length) return resolve({});
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString("utf8")));
      } catch {
        reject(Object.assign(new Error("invalid JSON body"), { status: 400 }));
      }
    });
    req.on("error", reject);
  });
}

function sseHead(res, extraHeaders = {}) {
  res.writeHead(200, {
    "content-type": "text/event-stream; charset=utf-8",
    "cache-control": "no-cache, no-transform",
    connection: "keep-alive",
    "x-accel-buffering": "no",
    ...extraHeaders
  });
  if (typeof res.flushHeaders === "function") res.flushHeaders();
}

function send(res, event, data) {
  res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
}

function jsonError(res, status, message, extraHeaders = {}) {
  res.writeHead(status, { "content-type": "application/json; charset=utf-8", ...extraHeaders });
  res.end(JSON.stringify({ error: message }));
}

function allowedHosts(req) {
  const host = String(req.headers["x-forwarded-host"] || req.headers.host || "")
    .split(",")[0]
    .trim();
  return [host, "docs.ace-base.cc", "localhost:5173", "127.0.0.1:5173"];
}

export default async function handler(req, res) {
  if (req.method === "OPTIONS") {
    res.writeHead(204, { allow: "POST, OPTIONS" });
    res.end();
    return;
  }
  if (req.method !== "POST") {
    res.writeHead(405, { allow: "POST, OPTIONS", "content-type": "application/json" });
    res.end(JSON.stringify({ error: "method not allowed" }));
    return;
  }
  if (process.env.ACE_ASSISTANT_DISABLED === "1") {
    jsonError(res, 503, "assistant is disabled");
    return;
  }
  if (!isAllowedOrigin(req.headers.origin, allowedHosts(req))) {
    jsonError(res, 403, "origin not allowed");
    return;
  }

  const limit = limiter.check(clientKey(req.headers));
  if (!limit.allowed) {
    jsonError(res, 429, "too many requests", { "retry-after": String(limit.retryAfter) });
    return;
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch (error) {
    jsonError(res, error.status || 400, error.message);
    return;
  }

  const question = normalizeQuestion(body.question);
  if (question.length < 2) {
    jsonError(res, 400, "question is required");
    return;
  }

  const history = normalizeHistory(body.history);
  const page = typeof body.page === "string" && body.page.startsWith("/") ? body.page : "";

  let loaded;
  try {
    loaded = await loadIndex(req);
  } catch (error) {
    console.error("assistant: index load failed", error.message);
    jsonError(res, 503, "documentation index unavailable");
    return;
  }

  const hits = search(loaded.search, question, { limit: 6, page });
  const sources = toSources(hits);
  const provider = createProvider(process.env);

  const controller = new AbortController();
  // res "close" fires when the client disconnects. Listening on req instead
  // would abort as soon as the request body is consumed.
  let finished = false;
  res.on("close", () => {
    if (!finished) controller.abort();
  });

  sseHead(res);
  send(res, "meta", {
    mode: provider.mode,
    provider: provider.provider,
    model: provider.model,
    sources,
    retrieved: hits.length
  });

  try {
    if (!hits.length) {
      send(res, "delta", {
        text: "I could not find a section in ACE-DOCS that matches that. Try naming the product or API — Typace, Ace ID SDK, Ace ID CLI — or ask about a page from the sidebar."
      });
    } else {
      const system = buildSystemPrompt(buildContext(hits), page);
      const messages = [...history, { role: "user", content: question }];
      for await (const delta of provider.stream({
        system,
        messages,
        hits,
        signal: controller.signal
      })) {
        if (controller.signal.aborted) break;
        send(res, "delta", { text: delta });
      }
    }
    send(res, "done", { mode: provider.mode, model: provider.model });
  } catch (error) {
    if (error.name !== "AbortError" && !controller.signal.aborted) {
      console.error("assistant: stream failed", error.message, error.detail || "");
      send(res, "error", {
        message:
          provider.mode === "docs-only"
            ? "The documentation search worked, but the answer could not be generated."
            : "The model request failed. Check the provider configuration and try again."
      });
    }
  } finally {
    finished = true;
    res.end();
  }
}

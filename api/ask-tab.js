/**
 * POST /api/ask-tab
 *
 * Grounded, streaming answers about ACE-DOCS. The flow is:
 *   question -> BM25 over the static documentation index -> prompt -> stream.
 *
 * Environment (all optional; without OPENAI_* the assistant runs in docs-only mode):
 *   OPENAI_BASE_URL    OpenAI-compatible base URL (OpenAI, Groq, OpenRouter, Ollama, ...)
 *   OPENAI_API_KEY     key for that endpoint (optional for a local endpoint)
 *   OPENAI_MODEL       model name at that endpoint
 *   ASK_TAB_MAX_TOKENS default 2048
 *   ASK_TAB_DISABLED   set to "1" to switch the widget off server-side
 *   ASK_TAB_ALLOW_NO_ORIGIN  set to "1" to accept requests without an
 *                            Origin header (server-to-server callers only)
 *   ASK_TAB_RATE_LIMIT       requests per window, default 20
 *   ASK_TAB_RATE_WINDOW_MS   window length, default 600000
 *   ASK_TAB_SEARCH_SITES     comma-separated hostnames the assistant may search
 *                            on the web (DuckDuckGo, no key). Empty = web search off.
 *   UPSTASH_REDIS_REST_URL / _TOKEN (or KV_REST_API_URL / _TOKEN) enable the
 *                            shared rate limiter
 */
import { readFile } from "node:fs/promises";
import path from "node:path";

import { createProvider } from "./_lib/providers.js";
import { createSearchIndex, search, toSources, buildContext } from "./_lib/retrieval.js";
import {
  buildSystemPrompt,
  buildUserMessage,
  buildRetrievalQuery,
  normalizeHistory,
  normalizeQuestion,
  checkOrigin
} from "./_lib/prompt.js";
import { createLimiterFromEnv, clientKey } from "./_lib/rate-limit.js";
import { parseSiteList, selectSites, searchSites, fetchPageText } from "./_lib/web-search.js";

export const config = { maxDuration: 30 };

const MAX_BODY_BYTES = 32 * 1024;
const limiter = createLimiterFromEnv(process.env);

let indexPromise = null;

async function readIndexFromDisk() {
  const candidates = [
    path.join(process.cwd(), "docs", "public", "ask-tab-index.json"),
    path.join(process.cwd(), "ask-tab-index.json")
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
  const response = await fetch(`${proto}://${host}/ask-tab-index.json`, {
    signal: AbortSignal.timeout(5000)
  });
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
      const search = createSearchIndex(raw.chunks);
      // Every word the docs use anywhere, so a term that exists in another page
      // is not mistaken for a question the docs cannot answer.
      return { raw, search, vocabulary: new Set(search.df.keys()) };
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
  if (res.writableEnded || res.destroyed) return;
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

/** Web sources the server allows; the widget reads this to show its choices. */
function allowedWebSites() {
  return parseSiteList(process.env.ASK_TAB_SEARCH_SITES || "");
}

/**
 * Web hits for the question: DDG results on the chosen, allowlisted sites,
 * with each page read when possible and the search snippet kept otherwise.
 * Any failure yields no web hits, so docs answers still work.
 */
async function webHitsFor(question, requestedSites) {
  const sites = selectSites(requestedSites, allowedWebSites());
  if (!sites.length) return { sites, hits: [] };
  try {
    const results = await searchSites(question, sites, { limit: 3 });
    const pages = await Promise.all(
      results.map((item) => fetchPageText(item.url, sites).catch(() => null))
    );
    const hits = results.map((item, index) => {
      const page = pages[index];
      const text = page?.text || item.snippet || "";
      return {
        chunk: {
          path: item.url,
          title: page?.title || item.title,
          heading: "Web page (search result)",
          url: item.url,
          text
        },
        score: 0
      };
    }).filter((hit) => hit.chunk.text);
    return { sites, hits };
  } catch (error) {
    console.error("ask-tab: web search failed", error.message);
    return { sites, hits: [] };
  }
}

export default async function handler(req, res) {
  if (req.method === "GET") {
    // Health check. Besides the web-search choices it reports which provider is
    // answering, so a deployment that is silently quoting documentation (no
    // model configured) is visible from `curl https://<host>/api/ask-tab`
    // instead of only showing up as "pasted docs" in the widget.
    const provider = createProvider(process.env);
    res.writeHead(200, { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=60" });
    res.end(
      JSON.stringify({
        webSources: allowedWebSites(),
        disabled: process.env.ASK_TAB_DISABLED === "1",
        mode: provider.mode,
        provider: provider.providerName,
        model: provider.model,
        reason: provider.reason
      })
    );
    return;
  }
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
  if (process.env.ASK_TAB_DISABLED === "1") {
    jsonError(res, 503, "assistant is disabled");
    return;
  }
  const origin = checkOrigin({
    origin: req.headers.origin,
    secFetchSite: req.headers["sec-fetch-site"],
    allowedHosts: allowedHosts(req),
    allowNoOrigin: process.env.ASK_TAB_ALLOW_NO_ORIGIN === "1"
  });
  if (!origin.allowed) {
    jsonError(res, 403, "origin not allowed");
    return;
  }

  const limit = await limiter.check(clientKey(req.headers));
  if (!limit.allowed) {
    jsonError(res, 429, "too many requests", {
      "retry-after": String(limit.retryAfter),
      "x-ratelimit-limit": String(limiter.limit),
      "x-ratelimit-backend": limit.backend
    });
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
  const retrievalQuery = buildRetrievalQuery(question, history);
  const page = typeof body.page === "string" && body.page.startsWith("/") ? body.page : "";

  let loaded;
  try {
    loaded = await loadIndex(req);
  } catch (error) {
    console.error("ask-tab: index load failed", error.message);
    jsonError(res, 503, "documentation index unavailable");
    return;
  }

  // Both modes take the same evidence: a model needs enough to answer a task,
  // and the docs-only quote should still find the section that answers it.
  const provider = createProvider(process.env);
  const docHits = search(loaded.search, retrievalQuery, {
    limit: 8,
    perPage: 3,
    page
  });
  const web = await webHitsFor(retrievalQuery, body.webSources);
  const hits = [...docHits, ...web.hits];
  const sources = toSources(hits);

  const controller = new AbortController();
  // res "close" fires when the client disconnects. Listening on req instead
  // would abort as soon as the request body is consumed.
  let finished = false;
  res.on("close", () => {
    if (!finished) controller.abort();
  });

  sseHead(res, {
    "x-ratelimit-limit": String(limiter.limit),
    "x-ratelimit-remaining": String(limit.remaining),
    "x-ratelimit-backend": limit.backend
  });
  send(res, "meta", {
    mode: provider.mode,
    provider: provider.provider,
    providerName: provider.providerName,
    model: provider.model,
    reason: provider.reason,
    sources,
    retrieved: hits.length,
    webSearched: web.sites,
    rateLimit: { backend: limit.backend, remaining: limit.remaining }
  });

  // Reasoning models can take several seconds before the first token. A comment
  // frame keeps proxies from closing or buffering the idle stream; the client
  // parser ignores frames without data.
  const heartbeat = setInterval(() => {
    if (!res.writableEnded && !res.destroyed) res.write(": keep-alive\n\n");
  }, 10000);

  try {
    if (!hits.length) {
      send(res, "delta", {
        text: "I could not find a section in ACE-DOCS that matches that. Try naming the product or API — Ace ID, AIDC, Ace ID SDK, Ace ID CLI — or ask about a page from the sidebar."
      });
    } else {
      const system = buildSystemPrompt(buildContext(hits), page);
      // Earlier turns are folded into the user message as an unverified
      // transcript instead of being replayed as real assistant turns.
      const messages = [{ role: "user", content: buildUserMessage(question, history) }];
      for await (const delta of provider.stream({
        system,
        messages,
        hits,
        question,
        vocabulary: loaded.vocabulary,
        signal: controller.signal
      })) {
        if (controller.signal.aborted) break;
        send(res, "delta", { text: delta });
      }
    }
    send(res, "done", { mode: provider.mode, model: provider.model });
  } catch (error) {
    if (error.name !== "AbortError" && !controller.signal.aborted) {
      console.error("ask-tab: stream failed", error.message, error.detail || "");
      send(res, "error", {
        message:
          provider.mode === "docs-only"
            ? "The documentation search worked, but the answer could not be generated."
            : "The model request failed. Check the provider configuration and try again."
      });
    }
  } finally {
    finished = true;
    clearInterval(heartbeat);
    res.end();
  }
}

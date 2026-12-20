/**
 * Client-side docs-only fallback for Ask TAB.
 *
 * When the site is served from a static host (where POST /api/ask-tab returns
 * a 404 or an empty 200 without text/event-stream), Ask TAB answers directly
 * from the static /ask-tab-index.json asset using the same BM25 retrieval as
 * the serverless endpoint.
 */
import { createSearchIndex, search, toSources } from "../../../../api/_lib/retrieval.js";

const indexCache = new WeakMap();

function getSearchIndex(indexData) {
  let cached = indexCache.get(indexData);
  if (!cached) {
    cached = createSearchIndex(indexData.chunks);
    indexCache.set(indexData, cached);
  }
  return cached;
}

import { renderExtractive } from "../../../../api/_lib/answer.js";

/** True only when a fetch response is a usable SSE stream. */
export function isEventStreamResponse(response) {
  if (!response || !response.ok || !response.body) return false;
  const contentType = String(response.headers?.get?.("content-type") || "").toLowerCase();
  return contentType.includes("text/event-stream");
}

/**
 * Produces a grounded docs-only answer and source list from ask-tab-index.json.
 */
export function answerFromIndex(indexData, question, { page = "", limit = 6 } = {}) {
  if (!indexData || !Array.isArray(indexData.chunks) || !indexData.chunks.length) {
    return null;
  }

  const hits = search(getSearchIndex(indexData), question, { limit, page });
  const sources = toSources(hits);

  if (!hits.length) {
    return {
      mode: "docs-only",
      sources: [],
      content:
        "I could not find a section in ACE-DOCS that matches that. Try naming the product or API — Typace, Ace ID SDK, Ace ID CLI — or ask about a page from the sidebar."
    };
  }

  const rendered = renderExtractive(question, hits);
  const citations = sources.map((source) => `[${source.n}]`).join(" ");
  const hasSourceCitation = sources.some((source) => rendered?.includes(`[${source.n}]`));
  const content = hasSourceCitation
    ? rendered
    : `${rendered || "I found related documentation, but could not extract a direct answer from the retrieved text."}\n\nSources: ${citations}`;

  return { mode: "docs-only", sources, content };
}

/**
 * Client-side docs-only fallback for Ask TAB.
 *
 * When the site is served from a static host (where POST /api/ask-tab returns
 * a 404 or an empty 200 without text/event-stream), Ask TAB answers directly
 * from the static /ask-tab-index.json asset using the same BM25 retrieval as
 * the serverless endpoint.
 */
import { createSearchIndex, search, toSources } from "../../../../api/_lib/retrieval.js";
import { extractiveAnswer, withCitation } from "../../../../api/_lib/answer.js";

const indexCache = new WeakMap();

function getSearchIndex(indexData) {
  let cached = indexCache.get(indexData);
  if (!cached) {
    cached = createSearchIndex(indexData.chunks);
    indexCache.set(indexData, cached);
  }
  return cached;
}

/** True only when a fetch response is a usable SSE stream. */
export function isEventStreamResponse(response) {
  if (!response || !response.ok || !response.body) return false;
  const contentType = String(response.headers?.get?.("content-type") || "").toLowerCase();
  return contentType.includes("text/event-stream");
}

/**
 * True when the response means "this host has no /api/ask-tab function" rather
 * than "the function answered and refused". Static hosts reply 404, 405 or 501,
 * or return an HTML page with a 200; a 403 (origin), 429 (rate limit) or 5xx is
 * a real answer from the function and must be shown, not papered over with
 * documentation quotes.
 */
export function isMissingEndpointResponse(response) {
  if (!response) return true;
  if ([404, 405, 501].includes(response.status)) return true;
  if (!response.ok) return false;
  return !isEventStreamResponse(response);
}

const NO_MATCH =
  "I could not find a section in ACE-DOCS that matches that. Try naming the product or API — Typace, Ace ID SDK, Ace ID CLI — or ask about a page from the sidebar.";

/**
 * Composes the docs-only answer: the single best passage with its citation,
 * then pointers to the other pages that came back, so the reader gets an
 * answer and a next step instead of a dump of every retrieved section.
 */
export function composeAnswer(question, hits, sources) {
  const best = extractiveAnswer(question, hits);
  if (!best?.leadText) return NO_MATCH;

  const answer = `**Closest documented passage:**\n\n${withCitation(best.leadText, best.sourceNumber)}`;
  const related = sources
    .filter((source) => source.n !== best.sourceNumber)
    .slice(0, 2)
    .filter((source) => source.url && /^https?:|^\//.test(source.url))
    .map((source) => {
      const label = [source.title, source.heading].filter(Boolean).join(" > ");
      return `[${label || source.url}](${source.url})`;
    });

  if (!related.length) return answer;
  return `${answer}\n\nRelated pages: ${related.join(" · ")}`;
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
    return { mode: "docs-only", sources: [], content: NO_MATCH };
  }

  return { mode: "docs-only", sources, content: composeAnswer(question, hits, sources) };
}

/**
 * Same answer, delivered in word-sized pieces so the panel types it out like a
 * streamed reply instead of dropping a finished paragraph on the reader.
 */
export async function* streamFromIndex(indexData, question, options = {}) {
  const answer = answerFromIndex(indexData, question, options);
  if (!answer) return;
  yield { type: "meta", sources: answer.sources, mode: answer.mode };
  for (const piece of answer.content.match(/\s*\S+/g) || []) {
    yield { type: "delta", text: piece };
  }
}

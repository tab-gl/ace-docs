import { excerpt } from "./excerpt.js";
import { tokenize } from "./retrieval.js";

const MAX_LEAD = 900;

function blocksOf(text) {
  const out = [];
  let buf = [];
  let inFence = false;
  for (const line of String(text || "").split("\n")) {
    if (/^\s*```/.test(line)) inFence = !inFence;
    if (!inFence && line.trim() === "") {
      if (buf.length) out.push(buf.join("\n"));
      buf = [];
    } else {
      buf.push(line);
    }
  }
  if (buf.length) out.push(buf.join("\n"));
  return out;
}

function score(block, terms) {
  if (!terms.size) return 0;
  const words = new Set(tokenize(block));
  let hits = 0;
  for (const term of terms) if (words.has(term)) hits++;
  return hits / terms.size;
}

/**
 * Selects the single most relevant documentation block when no model is
 * configured. This is deliberately an excerpt fallback, not fake synthesis.
 */
export function extractiveAnswer(question, hits) {
  const top = (hits || []).slice(0, 6);
  if (!top.length) return null;
  const terms = new Set(tokenize(question).filter((term) => term.length > 2));

  const ranked = top
    .flatMap((hit, position) =>
      blocksOf(hit.chunk.text)
        .filter((block) => !/^\s*#/.test(block))
        .map((block) => ({ block: block.trim(), position, value: score(block, terms) }))
    )
    .sort((a, b) => b.value - a.value || a.position - b.position);

  // Retrieval already ranked these chunks. If a generic question has no
  // token overlap inside an individual paragraph, use the first retrieved
  // block rather than returning an empty answer.
  const best = ranked[0];
  if (!best) return null;

  // Keep block-aware truncation where possible. A single oversized line still
  // needs a bounded fallback so the assistant never emits an empty response.
  const leadText = excerpt(best.block, MAX_LEAD) || best.block.slice(0, MAX_LEAD).trim();
  return {
    leadText,
    sourceNumber: best.position + 1
  };
}

export function renderExtractive(question, hits) {
  const answer = extractiveAnswer(question, hits);
  if (answer?.leadText) {
    return `**Closest documented passage:**\n\n${answer.leadText} [${answer.sourceNumber}]`;
  }

  const sourceRefs = (hits || []).slice(0, 3).map((_, index) => `[${index + 1}]`).join(" ");
  if (!sourceRefs) return null;

  return `I found related documentation, but could not extract a direct answer from the retrieved text. The closest matches are ${sourceRefs}. Try asking about a specific product, feature or API.`;
}

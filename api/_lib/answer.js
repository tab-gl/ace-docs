import { excerpt } from "./excerpt.js";
import { tokenize } from "./retrieval.js";

const MAX_LEAD = 700;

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
 * Builds a direct answer without a language model: the block that best matches
 * the question leads, followed by the cited sections. Shared by the API and the
 * static-host fallback so both answer the same way.
 */
export function extractiveAnswer(question, hits) {
  const top = (hits || []).slice(0, 3);
  if (!top.length) return null;
  const terms = new Set(tokenize(question).filter((t) => t.length > 2));

  const ranked = top
    .flatMap((hit, position) =>
      blocksOf(hit.chunk.text)
        .filter((block) => !/^\s*#/.test(block))
        .map((block) => ({ block: block.trim(), position, value: score(block, terms) }))
    )
    .sort((a, b) => b.value - a.value || a.position - b.position);

  const best = ranked[0];
  const lead = best && best.value > 0 ? best : null;
  const leadText = lead ? excerpt(lead.block, MAX_LEAD) : "";
  const citations = top.map((hit, position) => ({
    label: `**[${position + 1}] ${hit.chunk.title} › ${hit.chunk.heading}**`,
    body: excerpt(hit.chunk.text, 900)
  }));

  return { leadText, citations };
}

export function renderExtractive(question, hits) {
  const answer = extractiveAnswer(question, hits);
  if (!answer) return null;
  const parts = [];
  if (answer.leadText) parts.push(answer.leadText);
  for (const cite of answer.citations) parts.push(`${cite.label}\n\n${cite.body}`);
  return parts.join("\n\n");
}

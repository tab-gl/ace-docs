import { excerpt } from "./excerpt.js";
import { tokenize } from "./retrieval.js";

const MAX_LEAD = 900;

// Question words that carry no meaning for block selection. "How do I install
// it on Windows" must rank the Windows install paragraph, not every paragraph
// that happens to contain "the" and "how".
const STOPWORDS = new Set([
  "the", "and", "for", "how", "what", "when", "where", "which", "who", "why",
  "does", "did", "can", "could", "should", "would", "with", "from", "into", "this",
  "that", "these", "those", "you", "your", "are", "was", "were", "have", "has",
  "had", "not", "but", "its", "our", "them", "they", "there", "here", "use", "using"
]);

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

function score(block, terms, weights) {
  if (!terms.size) return 0;
  const words = new Set(tokenize(block));
  let hit = 0;
  let total = 0;
  for (const term of terms) {
    const weight = weights.get(term) ?? 1;
    total += weight;
    if (words.has(term)) hit += weight;
  }
  return total ? hit / total : 0;
}

/**
 * Rarity weights for the question's terms, measured over the retrieved chunks.
 * Without them a short blurb that mentions "Windows" once outranks the actual
 * Windows install section, because both cover the same share of the question.
 */
function termWeights(terms, top) {
  const weights = new Map();
  for (const term of terms) {
    let df = 0;
    for (const hit of top) {
      if (tokenize(hit.chunk.text).includes(term)) df++;
    }
    weights.set(term, Math.log(1 + top.length / (1 + df)) + 0.2);
  }
  return weights;
}

/** Selects the single most relevant documentation block when no model is
 * configured. This is deliberately an excerpt fallback, not fake synthesis. */
export function extractiveAnswer(question, hits) {
  const top = (hits || []).slice(0, 6);
  if (!top.length) return null;
  const terms = new Set(
    tokenize(question).filter((term) => term.length > 2 && !STOPWORDS.has(term))
  );
  const weights = termWeights(terms, top);

  // Walk the retrieved chunks in rank order and quote the best block from the
  // first one that actually covers the question. Retrieval already decided which
  // section matches; re-ranking blocks across every chunk is what made a generic
  // overview paragraph beat the section that answers the question.
  for (const [position, hit] of top.entries()) {
    const blocks = blocksOf(hit.chunk.text)
      .filter((block) => !/^\s*#/.test(block))
      .map((block) => block.trim())
      .filter(Boolean);
    if (!blocks.length) continue;

    // A table or a bare list of links is a reference, not an answer.
    const prose = blocks.filter((block) => !/^\s*\|/.test(block) && !isLinkList(block));
    const pool = prose.length ? prose : blocks;
    const best = pool
      .map((block) => ({ block, value: score(block, terms, weights) }))
      .sort((a, b) => b.value - a.value)[0];

    if (best && best.value > 0) {
      return {
        leadText: excerpt(best.block, MAX_LEAD) || best.block.slice(0, MAX_LEAD).trim(),
        sourceNumber: position + 1
      };
    }
  }

  // No block shares a term with the question: quote the top hit rather than
  // returning nothing.
  const fallbackBlock = blocksOf(top[0].chunk.text)
    .map((block) => block.trim())
    .filter(Boolean)[0];
  if (!fallbackBlock) return null;
  return {
    leadText: excerpt(fallbackBlock, MAX_LEAD) || fallbackBlock.slice(0, MAX_LEAD).trim(),
    sourceNumber: 1
  };
}

function isLinkList(block) {
  const lines = String(block || "").split("\n").filter((line) => line.trim());
  if (!lines.length) return false;
  const linkLines = lines.filter((line) => /^\s*[-*]\s*\[[^\]]+\]\(/.test(line)).length;
  return linkLines === lines.length && lines.length > 1;
}

/**
 * Appends a citation marker so it stays prose. A marker written straight after
 * a table row or an open code fence is parsed as part of that block and never
 * becomes a citation link, which is why it gets its own paragraph there.
 */
export function withCitation(text, sourceNumber) {
  const body = String(text || "").trimEnd();
  const lastLine = body.split("\n").filter((line) => line.trim()).at(-1) || "";
  const glued = /^\s*(\||```|~~~)/.test(lastLine);
  return `${body}${glued ? "\n\n" : " "}[${sourceNumber}]`;
}

export function renderExtractive(question, hits) {
  const answer = extractiveAnswer(question, hits);
  if (answer?.leadText) {
    return `**Closest documented passage:**\n\n${withCitation(answer.leadText, answer.sourceNumber)}`;
  }

  const sourceRefs = (hits || []).slice(0, 3).map((_, index) => `[${index + 1}]`).join(" ");
  if (!sourceRefs) return null;

  return `I found related documentation, but could not extract a direct answer from the retrieved text. The closest matches are ${sourceRefs}. Try asking about a specific product, feature or API.`;
}

import { excerpt } from "./excerpt.js";
import { tokenize, stem } from "./retrieval.js";

const MAX_LEAD = 900;

// Below this share of the question's weighted terms, the best passage does not
// really answer it ("how old is the company" should not return a staff bio).
const MIN_COVERAGE = 0.28;

// A question about a word the documentation never uses ("who funds the company",
// "does it work on Fedora") cannot be answered from the corpus, however well a
// passage scores on the words that are there.
const STRONG_COVERAGE = 0.5;

export const NOT_FOUND =
  "I could not find this in ACE-DOCS. Try naming the product or API — Ace ID, AIDC, Ace ID SDK, Ace ID CLI — or ask about a page from the sidebar.";

// Question words and generic verbs that carry no meaning for block selection.
// "How do I install it on Windows" must rank the Windows install paragraph,
// not every paragraph that happens to contain "the" and "how".
const STOPWORDS = new Set([
  "the", "and", "for", "how", "what", "when", "where", "which", "who", "why",
  "does", "did", "can", "could", "should", "would", "with", "from", "into", "this",
  "that", "these", "those", "you", "your", "are", "was", "were", "have", "has",
  "had", "not", "but", "its", "our", "them", "they", "there", "here", "use", "using",
  "need", "needs", "want", "wants", "get", "gets", "please", "tell", "explain", "show",
  "give", "about", "after", "before", "between", "also", "just", "much", "many", "more",
  "most", "some", "any", "all", "one", "two", "like", "work", "works", "make", "made",
  "support", "supports", "supported", "allow", "allows", "available", "possible", "include",
  "includes", "included", "require", "requires", "required", "provide", "provides", "help",
  "handle", "handles", "enable", "enabled", "disable", "disabled", "able", "whether", "there"
]);

/** Stemmed token set: the same normalisation the index uses. */
function tokenSet(text) {
  return new Set(tokenize(text).map(stem));
}

/** Everything a chunk says about itself: its title, parent heading, heading and body. */
function chunkText(chunk) {
  return [chunk.title, chunk.parent, chunk.heading, chunk.text].filter(Boolean).join("\n");
}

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
  const words = tokenSet(block);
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
  const seen = top.map((hit) => tokenSet(hit.chunk.text));
  for (const term of terms) {
    let df = 0;
    for (const words of seen) if (words.has(term)) df++;
    weights.set(term, Math.log(1 + top.length / (1 + df)) + 0.2);
  }
  return weights;
}

/**
 * Question terms the retrieved chunks do not mention (heading included).
 *
 * With the corpus vocabulary, a term that exists on another page is not
 * "unknown": retrieval simply did not surface that page. Only a word the docs
 * never use at all ("fedora", "funding") is a real signal that the docs cannot
 * answer the question.
 */
function unknownTerms(terms, top, vocabulary) {
  const unknown = [];
  const seen = top.map((hit) => tokenSet(chunkText(hit.chunk)));
  for (const term of terms) {
    if (seen.some((words) => words.has(term))) continue;
    if (vocabulary && vocabulary.has(term)) continue;
    unknown.push(term);
  }
  return unknown;
}

/** Selects the single most relevant documentation block when no model is
 * configured. This is deliberately an excerpt fallback, not fake synthesis. */
export function extractiveAnswer(question, hits, { vocabulary } = {}) {
  const top = (hits || []).slice(0, 8);
  if (!top.length) return null;
  const terms = new Set(
    tokenize(question)
      .filter((term) => term.length > 2 && !STOPWORDS.has(term))
      .map(stem)
  );
  const weights = termWeights(terms, top);
  const unknown = unknownTerms(terms, top, vocabulary);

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

    // A section whose body is only links or a table still answers: score the whole
    // chunk as well, so "where do I start with X" returns the pointers instead of
    // claiming the docs do not cover it.
    const chunkCoverage = score(chunkText(hit.chunk), terms, weights);
    if (best && (best.value > 0 || chunkCoverage > 0)) {
      return {
        signIn: signInStep(question, top, position),
        leadText: excerpt(best.block, MAX_LEAD) || best.block.slice(0, MAX_LEAD).trim(),
        sourceNumber: position + 1,
        coverage: Math.max(best.value, chunkCoverage),
        unknown,
        title: hit.chunk.title || "",
        heading: hit.chunk.heading || ""
      };
    }
  }

  // No block shares a term with the question: quote the top hit rather than
  // returning nothing, but report the coverage so the caller can say plainly
  // that the docs do not answer it.
  const fallbackBlock = blocksOf(top[0].chunk.text)
    .map((block) => block.trim())
    .filter(Boolean)[0];
  if (!fallbackBlock) return null;
  return {
    leadText: excerpt(fallbackBlock, MAX_LEAD) || fallbackBlock.slice(0, MAX_LEAD).trim(),
    sourceNumber: 1,
    coverage: 0,
    unknown,
    title: top[0].chunk.title || "",
    heading: top[0].chunk.heading || ""
  };
}

/** "Install and sign in" needs a second passage: the block with the login command. */
function signInStep(question, hits, used) {
  if (!/\binstall/i.test(question) || !/\b(sign|log)[\s-]?in\b/i.test(question)) return null;
  for (const [position, hit] of hits.entries()) {
    if (position === used) continue;
    const block = blocksOf(hit.chunk.text).find((item) => /^\s*```[\s\S]*\blogin\b/.test(item));
    if (block) return { text: block.trim(), sourceNumber: position + 1 };
  }
  return null;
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

/** Whether a selected passage may be presented as an answer. */
export function answersQuestion(answer) {
  if (!answer || answer.coverage < MIN_COVERAGE) return false;
  // A passage can score well while the word that makes the question specific is
  // missing entirely; that is a "not in the docs" answer, not an answer.
  if ((answer.unknown || []).length && answer.coverage < STRONG_COVERAGE) return false;
  return true;
}

/**
 * Docs-only answer: the section it came from, the passage itself, cited. The
 * label is the page and heading rather than "closest documented passage", so the
 * reader sees where the answer lives and can open the page.
 */
export function formatExtractive(answer) {
  const label = [answer.title, answer.heading].filter(Boolean).join(" › ");
  const extra = answer.signIn
    ? `\n\n**Sign in** [${answer.signIn.sourceNumber}]\n\n${answer.signIn.text}`
    : "";
  if (!label) return withCitation(answer.leadText, answer.sourceNumber) + extra;
  // With a label the citation belongs on the label line: after a code block or a
  // list it would otherwise be orphaned on a line of its own.
  return `**${label}** [${answer.sourceNumber}]\n\n${answer.leadText}${extra}`;
}

export function renderExtractive(question, hits, options) {
  const answer = extractiveAnswer(question, hits, options);
  if (!answersQuestion(answer)) return NOT_FOUND;
  return formatExtractive(answer);
}

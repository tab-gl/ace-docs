/**
 * Lexical retrieval for Ask TAB.
 *
 * BM25 over the heading-scoped chunks produced by
 * scripts/build-ask-tab-index.mjs. No embeddings, no database and no paid
 * service: the whole index ships as a static JSON asset, which keeps the
 * assistant free to run and deterministic to debug.
 */

const K1 = 1.5;
const B = 0.75;

const TITLE_BOOST = 0.9;

// Naming the platform in a question ("the PHP SDK", "for Flutter") should land
// on that platform's page even when a generic word in another page's body
// matches better. A word that appears in only one page title identifies that
// page; a word every SDK page shares ("sdk", "ace") identifies nothing.
const TITLE_IDENTITY_WEIGHT = 3;

const STOPWORDS = new Set([
  "a", "an", "and", "are", "as", "at", "be", "but", "by", "can", "do", "does",
  "for", "from", "has", "have", "how", "i", "if", "in", "into", "is", "it",
  "its", "me", "my", "of", "on", "or", "our", "so", "that", "the", "their",
  "then", "there", "these", "this", "to", "was", "we", "were", "what", "when",
  "where", "which", "who", "why", "will", "with", "you", "your",
  "use", "used", "using", "any", "can", "how"
]);

/** Lowercase alphanumeric tokenizer that keeps identifiers usable. */
export function tokenize(text) {
  if (!text) return [];
  return String(text)
    .toLowerCase()
    .match(/[\p{L}\p{N}]+/gu) || [];
}

/**
 * Light suffix stripping so a question matches the wording of the docs:
 * configure / configured / configuration, verify / verifying, install /
 * installing / installed, token / tokens, entry / entries. Deliberately small:
 * it only removes endings that change nothing about what the word means.
 */
export function stem(term) {
  let t = String(term || "");
  if (t.length > 3 && t.endsWith("ies")) {
    t = `${t.slice(0, -3)}y`;
  } else if (t.length > 4 && t.endsWith("ing")) {
    t = t.slice(0, -3);
    if (/([bcdfghjkmnpqrtvwxy])\1$/.test(t)) t = t.slice(0, -1);
    if (t.length > 4 && t.endsWith("i")) t = `${t.slice(0, -1)}y`;
  } else if (t.length > 3 && t.endsWith("ed")) {
    t = t.slice(0, -2);
    if (/([bcdfghjkmnpqrtvwxy])\1$/.test(t)) t = t.slice(0, -1);
  } else if (t.length > 4 && t.endsWith("s") && !/(ss|us|is)$/.test(t)) {
    t = t.slice(0, -1);
  }
  if (t.length > 4 && t.endsWith("e")) t = t.slice(0, -1);
  if (t.length > 4 && t.endsWith("ation")) t = t.slice(0, -3);
  if (t.length > 5 && t.endsWith("at")) t = t.slice(0, -2);
  return t;
}

/**
 * Index terms: tokenized, stopword-filtered and stemmed. The document and the
 * query go through the same function, so both sides agree on the root.
 */
export function indexTerms(text) {
  return tokenize(text)
    .filter((term) => term.length > 1 && !STOPWORDS.has(term))
    .map(stem);
}

// Sections about leaving an old version or pointing elsewhere rarely answer a
// how-to question, so they rank lower unless the question asks for them.
const SIDE_HEADING = /^(related|upgrading|migrat)/i;
const SIDE_INTENT = /upgrad|migrat|older|legacy|related/i;

const LOGIN_COMMAND = /^\s*(aid|ace-id) login\b/m;

// The CLI's own login command is strong evidence for "how do I sign in" only
// when the question is about the CLI. Without this, a question about the
// Flutter SDK ranks the CLI page first because the word "login" is in it.
const CLI_INTENT = /\b(cli|command[\s-]?line|terminal|shell)\b/i;

// Everyday words for the same product. "console" is what most people call
// AIDC, and the docs spell the product AIDC.
const ALIASES = [
  [/\b(console|dashboard|dev(eloper)? (console|dashboard))\b/i, "aidc"]
];

/** Query terms, plus the command name behind the everyday phrase for it. */
export function queryTerms(query) {
  const terms = indexTerms(query);
  if (/\b(sign|log)(ing)?[\s-]?in\b/i.test(query)) terms.push("login");
  for (const [pattern, term] of ALIASES) if (pattern.test(query)) terms.push(term);
  return [...new Set(terms)];
}

/**
 * Precomputes document frequencies and lengths. Chunks are the source of
 * truth; every derived field is attached to a copy so the index file stays
 * untouched.
 */
export function createSearchIndex(chunks) {
  const documents = chunks.map((chunk) => {
    const bodyTerms = indexTerms(chunk.text);
    const titleTerms = indexTerms(`${chunk.title} ${chunk.parent || ""} ${chunk.heading}`);
    const counts = new Map();
    for (const term of bodyTerms) counts.set(term, (counts.get(term) || 0) + 1);
    return {
      chunk,
      counts,
      titleTerms: new Set(titleTerms),
      titleOnly: new Set(indexTerms(chunk.title)),
      length: bodyTerms.length
    };
  });

  const df = new Map();
  for (const document of documents) {
    for (const term of document.counts.keys()) df.set(term, (df.get(term) || 0) + 1);
  }

  // How many pages have a term in their title. Used to tell a word that names
  // one page from a word that every SDK page shares.
  const titleDf = new Map();
  const seenPages = new Set();
  for (const document of documents) {
    if (seenPages.has(document.chunk.path)) continue;
    seenPages.add(document.chunk.path);
    for (const term of document.titleOnly) titleDf.set(term, (titleDf.get(term) || 0) + 1);
  }

  const averageLength =
    documents.reduce((sum, document) => sum + document.length, 0) / (documents.length || 1);

  return {
    documents, df, averageLength, size: documents.length,
    titleDf, pageCount: seenPages.size
  };
}

function idf(index, term) {
  const df = index.df.get(term) || 0;
  return Math.log(1 + (index.size - df + 0.5) / (df + 0.5));
}

/**
 * Ranks chunks for a query.
 *
 * @param {ReturnType<typeof createSearchIndex>} index
 * @param {string} query
 * @param {{ limit?: number, page?: string, perPage?: number }} options
 * @returns {Array<{ chunk: object, score: number }>}
 */
export function search(index, query, options = {}) {
  const { limit = 6, page = "", perPage = 2 } = options;
  const terms = queryTerms(query);
  if (!terms.length) return [];

  const normalizedQuery = String(query).toLowerCase().replace(/\s+/g, " ").trim();
  const cliQuestion = CLI_INTENT.test(query);
  const scored = [];

  for (const document of index.documents) {
    let score = 0;
    for (const term of terms) {
      const tf = document.counts.get(term) || 0;
      if (!tf) continue;
      const denominator =
        tf + K1 * (1 - B + (B * document.length) / (index.averageLength || 1));
      score += idf(index, term) * ((tf * (K1 + 1)) / denominator);
      if (document.titleTerms.has(term)) score += TITLE_BOOST;
    }
    for (const term of terms) {
      if (!document.titleOnly.has(term)) continue;
      const pages = index.titleDf?.get(term) || 1;
      score += TITLE_IDENTITY_WEIGHT * Math.log(1 + (index.pageCount || 1) / pages);
    }
    if (!score) continue;

    // Whole-query and page-affinity nudges. Both are small next to BM25 so
    // they only break near-ties.
    const haystack = `${document.chunk.heading} ${document.chunk.text}`.toLowerCase();
    if (normalizedQuery.length > 3 && haystack.includes(normalizedQuery)) score += 2.5;
    if (page && document.chunk.path === page) score += 1.2;

    // A sign-in question about the CLI wants the section that shows the command.
    if (cliQuestion && terms.includes("login") && LOGIN_COMMAND.test(document.chunk.text)) score += 3;

    if (SIDE_HEADING.test(document.chunk.heading) && !SIDE_INTENT.test(query)) score *= 0.5;

    scored.push({ chunk: document.chunk, score });
  }

  scored.sort((a, b) => b.score - a.score);

  // Keep the answer spread across pages instead of returning six sections of
  // the same document.
  const perPageCount = new Map();
  const picked = [];
  for (const hit of scored) {
    const used = perPageCount.get(hit.chunk.path) || 0;
    if (used >= perPage) continue;
    perPageCount.set(hit.chunk.path, used + 1);
    picked.push(hit);
    if (picked.length >= limit) break;
  }
  // The per-page cap must not drop the only section that shows the command.
  if (cliQuestion && terms.includes("login") && picked.length && !picked.some((hit) => LOGIN_COMMAND.test(hit.chunk.text))) {
    const command = scored.find((hit) => LOGIN_COMMAND.test(hit.chunk.text));
    if (command) picked.splice(Math.min(picked.length, limit - 1), 1, command);
  }
  return picked;
}

/** Compact source descriptors for the SSE payload and the UI. */
export function toSources(hits) {
  return hits.map((hit, position) => ({
    n: position + 1,
    title: hit.chunk.title,
    heading: hit.chunk.heading,
    url: hit.chunk.url,
    path: hit.chunk.path,
    snippet: hit.chunk.text.replace(/\s+/g, " ").slice(0, 240).trim()
  }));
}

/**
 * Numbered context block handed to the model. A sub-heading carries its parent
 * heading too, so "[3] Ace ID SDK > Server and SSR > Cookie options" says where
 * the excerpt sits without spending another excerpt on the parent section.
 */
export function buildContext(hits) {
  const described = new Set();
  return hits
    .map((hit, position) => {
      const { chunk } = hit;
      const trail = [chunk.title, chunk.parent, chunk.heading].filter(Boolean).join(" › ");
      // One line of orientation per page: what the product is, in the page's own
      // words. The same page does not repeat it on every excerpt.
      const description = chunk.description && !described.has(chunk.path) ? chunk.description : "";
      if (description) described.add(chunk.path);
      const pageLine = description ? `Page: ${description}\n` : "";
      return `[${position + 1}] ${trail}\nURL: ${chunk.url}\n${pageLine}\n${chunk.text}`;
    })
    .join("\n\n---\n\n");
}

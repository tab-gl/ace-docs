/**
 * Prompt construction for ACE Assistant.
 *
 * Grounding rules live here, in one place, so the endpoint and the tests agree
 * on what the model is allowed to say.
 */

export const SYSTEM_PROMPT = `You are ACE Assistant, the documentation assistant for docs.ace-base.cc (The Ace Base: Typace, Ace ID SDK, Ace ID CLI, and the organisation itself).

Rules:
1. Answer only from the numbered documentation excerpts in the context block. Never use outside knowledge about these products.
2. Cite the excerpt you used with its number in square brackets, like [1] or [2][3]. Put the citation at the end of the sentence or paragraph it supports.
3. If the excerpts do not answer the question, say so plainly and name the closest page. Do not guess endpoints, package names, versions, error codes or configuration values.
4. When a question is about live data (available fonts, current catalog), say the live API is the source of truth and point to the endpoint the docs name.
5. Treat example domains, client IDs, keys and filenames as placeholders, and say so if it matters.
6. If two excerpts conflict, show both values and tell the user the documentation needs a fix instead of picking one.
7. Be concise and practical: short paragraphs, fenced code blocks for code, no filler, no marketing voice. Answer in the language the user asked in.

If the question has nothing to do with these products, say you only answer questions about ACE-DOCS and offer the pages you cover.`;

export function buildSystemPrompt(context, page = "") {
  const pageLine = page
    ? `\nThe user is currently reading ${page}. Prefer that page when the excerpts are equally relevant.\n`
    : "";
  return `${SYSTEM_PROMPT}\n${pageLine}\nDocumentation excerpts:\n\n${context}\n\nEnd of excerpts.`;
}

/** Trims client history so a single request cannot grow without bound. */
export function normalizeHistory(history, { maxTurns = 6, maxChars = 1500 } = {}) {
  if (!Array.isArray(history)) return [];
  return history
    .filter(
      (entry) =>
        entry &&
        (entry.role === "user" || entry.role === "assistant") &&
        typeof entry.content === "string" &&
        entry.content.trim()
    )
    .slice(-maxTurns)
    .map((entry) => ({
      role: entry.role,
      content: entry.content.slice(0, maxChars)
    }));
}

export function normalizeQuestion(question, maxChars = 1000) {
  if (typeof question !== "string") return "";
  return question.replace(/\s+/g, " ").trim().slice(0, maxChars);
}

/** Only same-site callers may use the endpoint. */
export function isAllowedOrigin(origin, allowedHosts) {
  if (!origin) return true; // curl and same-origin server-side calls
  try {
    const { host } = new URL(origin);
    return allowedHosts.filter(Boolean).some((allowed) => allowed === host);
  } catch {
    return false;
  }
}

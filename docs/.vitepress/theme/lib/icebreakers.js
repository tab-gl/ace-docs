/**
 * Icebreaker cards: questions, not topics.
 *
 * A page's headings are turned into questions through templates ("What you need"
 * becomes Prerequisites, "Install" becomes Install), narrative headings are
 * skipped, and the curated list fills any slot that is left. Pure functions, so the
 * mapping is testable without mounting the panel.
 */

// Each one is something the docs can actually answer, so the first tap produces a
// real reply instead of a tour.
export const FALLBACK_SUGGESTIONS = [
  {
    label: "What is Ace ID?",
    question: "What is Ace ID, and what can I do with it?"
  },
  {
    label: "Add sign-in to my app",
    question: "How do I add Ace ID sign-in to my app?"
  },
  {
    label: "Install the CLI",
    question: "How do I install the Ace ID CLI and sign in?"
  }
];

const HEADING_TEMPLATES = [
  [/^(install|installation|installing|add the package|adding the package)\b/i, (t) => ({ label: "Install", question: `How do I install ${t}?` })],
  [/^(quick ?start|getting started|first steps)\b/i, (t) => ({ label: "Quick start", question: `What is the quickest way to get started with ${t}?` })],
  [/^(what you need|prerequisites?|requirements?)\b/i, (t) => ({ label: "Prerequisites", question: `What do I need before I start with ${t}?` })],
  [/^(sign ?in|signing in|log ?in|authentication)\b/i, (t) => ({ label: "Sign in", question: `How do I sign in with ${t}?` })],
  [/^(commands?|command reference|cli reference)\b/i, (t) => ({ label: "Commands", question: `Which commands does ${t} provide, and what do they do?` })],
  [/^(troubleshoot|errors?|known issues|common mistakes)\b/i, (t) => ({ label: "Fix an error", question: `What errors does ${t} raise, and how do I fix them?` })],
  [/^(config|configuration|settings|profiles?)\b/i, (t) => ({ label: "Configure", question: `How do I configure ${t}?` })],
  [/^(security|security notes|threat model)\b/i, (t) => ({ label: "Security", question: `What security guarantees does ${t} make?` })],
  [/^(migrat|upgrading|upgrade)\b/i, (t) => ({ label: "Upgrade", question: `How do I upgrade to ${t}?` })],
  [/^(api|endpoints?|requests?)\b/i, (t) => ({ label: "API", question: `Which API endpoints does ${t} expose?` })],
  [/^(deploy|deployment|hosting)\b/i, (t) => ({ label: "Deploy", question: `How do I deploy ${t}?` })],
  [/^(examples?|usage)\b/i, (t) => ({ label: "Examples", question: `Show me a working example of ${t}.` })]
];

/** Strips markup and trailing punctuation from a heading. */
export function cleanHeading(heading = "") {
  return String(heading)
    .replace(/`/g, "")
    .replace(/\([^)]*\)/g, "")
    .replace(/\s+/g, " ")
    .replace(/[\s:.—-]+$/, "")
    .trim();
}

/** One card for one heading, or null when the heading makes a poor card. */
export function questionForHeading(heading, title) {
  const clean = cleanHeading(heading);
  if (!clean) return null;
  const subject = title || "this project";

  for (const [pattern, build] of HEADING_TEMPLATES) {
    if (pattern.test(clean)) return build(subject);
  }

  // A narrative heading ("Welcome, and wherefore begin?") makes a poor card:
  // keep only short, topic-like ones and let the curated list fill the rest.
  if (clean.length > 24 || /\?$/.test(clean)) return null;
  return {
    label: clean,
    question: `How does "${clean}" work in ${subject}?`
  };
}

/**
 * Three cards for a page: its headings first, curated questions to fill the rest.
 *
 * @param {string[]} headings heading texts in document order
 * @param {string} title page title, used as the subject of each question
 */
export function buildSuggestions(headings = [], title = "") {
  const cards = [];
  const seen = new Set();

  for (const heading of headings) {
    const card = questionForHeading(heading, title);
    if (!card || seen.has(card.question)) continue;
    seen.add(card.question);
    cards.push(card);
    if (cards.length === 3) break;
  }

  for (const fallback of FALLBACK_SUGGESTIONS) {
    if (cards.length === 3) break;
    if (seen.has(fallback.question)) continue;
    seen.add(fallback.question);
    cards.push(fallback);
  }

  return cards;
}

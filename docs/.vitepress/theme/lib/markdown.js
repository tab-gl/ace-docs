/**
 * Markdown rendering for Ask TAB answers.
 *
 * Uses markdown-it, the same parser VitePress renders these docs with, with raw
 * HTML disabled so a model response can never inject markup.
 */
import MarkdownIt from "markdown-it";

const md = new MarkdownIt({
  html: false,
  linkify: true,
  breaks: true,
  typographer: false
});

// Citations like [1] become links to the matching source when the caller passes
// sources, otherwise a styled span. Only prose is touched: code blocks and inline
// code go through different rules and are left alone.
const CITATION = /[\[【](\d{1,2}(?:\s*[,;，、]\s*\d{1,2})*)[\]】]/g;

/**
 * A citation is a numbered chip, not a favicon: the number is the marker the
 * answer itself uses, it renders on every connection, and it needs no
 * third-party icon service that can answer with a blank image.
 */
function citationLink(number, source) {
  const href = md.utils.escapeHtml(source.url);
  const name = [source.title, source.heading].filter(Boolean).join(" › ");
  const label = md.utils.escapeHtml(name ? `Source ${number}: ${name}` : `Source ${number}`);
  return `<a class="ask-tab__cite" href="${href}" target="_blank" rel="noreferrer noopener" aria-label="${label}" title="${label}"><span class="ask-tab__cite-icon" aria-hidden="true">${number}</span></a>`;
}

/** A number the sources cannot resolve stays visible, marked as unresolved. */
function unresolvedCitation(number) {
  return `<span class="ask-tab__cite ask-tab__cite--unresolved" title="Citation ${number} has no matching source">${number}</span>`;
}

// Citations like [1], [1][2] or [1, 2] become numbered links to the matching
// source when the caller passes sources. A number no source matches stays
// visible as an unresolved marker, so the answer is never silently edited; with
// no sources at all it stays a plain chip. Only prose is touched: code blocks
// and inline code go through different rules and are left alone.
md.renderer.rules.text = (tokens, index, options, env) => {
  const escaped = md.utils.escapeHtml(tokens[index].content);
  // News and other plain Markdown keep square brackets as written.
  if (env?.citations === false) return escaped;
  const sources = Array.isArray(env?.sources) ? env.sources : [];
  return escaped.replace(CITATION, (match, list, offset, whole) => {
    // `items[0]` is code-like prose, not a citation: leave it exactly as written.
    if (/[\p{L}\p{N}_]/u.test(whole[offset - 1] || "")) return match;
    const parts = list.split(/\s*[,;，、]\s*/).map((number) => {
      if (!sources.length) return `<span class="ask-tab__cite">${number}</span>`;
      const source = sources.find((entry) => String(entry.n) === String(Number(number)));
      if (!source || !/^https?:|^\//.test(source.url || "")) return unresolvedCitation(number);
      return citationLink(Number(number), source);
    });
    return parts.join("");
  });
};

// Tables scroll sideways inside the sheet instead of stretching it.
md.renderer.rules.table_open = () => '<div class="ask-tab__table-wrap"><table>\n';
md.renderer.rules.table_close = () => "</table></div>\n";

// Model output can contain links. Absolute links open in a new tab without
// handing over the opener; markdown-it already refuses javascript: and data:.
const renderLinkOpen =
  md.renderer.rules.link_open ||
  ((tokens, index, options, env, self) => self.renderToken(tokens, index, options));

md.renderer.rules.link_open = (tokens, index, options, env, self) => {
  const href = tokens[index].attrGet("href") || "";
  if (/^https?:/i.test(href)) {
    tokens[index].attrSet("target", "_blank");
    tokens[index].attrSet("rel", "noreferrer noopener");
  }
  return renderLinkOpen(tokens, index, options, env, self);
};

/**
 * @param {string} text  markdown from the model
 * @param {Array<{n:number,url:string}>} [sources]  numbered sources for [n] links
 */
export function renderMarkdown(text, sources = []) {
  return md.render(String(text || ""), { sources });
}

/** Markdown without the Ask TAB citation chips (announcements, notes). */
export function renderPlainMarkdown(text) {
  return md.render(String(text || ""), { citations: false });
}

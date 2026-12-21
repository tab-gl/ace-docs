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

function citationLink(number, source) {
  let host = "";
  try {
    host = new URL(source.url, "https://docs.ace-base.cc").hostname.replace(/^www\./, "");
  } catch {
    return `<span class="ask-tab__cite">[${number}]</span>`;
  }
  const iconUrl = `https://icons.duckduckgo.com/ip3/${encodeURIComponent(host)}.ico`;
  const href = md.utils.escapeHtml(source.url);
  const name = [source.title, source.heading].filter(Boolean).join(" > ");
  const label = md.utils.escapeHtml(`Source ${number}: ${name || host}`);
  return `<a class="ask-tab__cite" href="${href}" target="_blank" rel="noreferrer noopener" aria-label="${label}" title="${label}"><img class="ask-tab__cite-icon" src="${iconUrl}" alt="" width="16" height="16" loading="lazy" decoding="async"><span class="ask-tab__cite-fallback" hidden>[${number}]</span><span class="visually-hidden">[${number}]</span></a>`;
}

// Citations like [1], [1][2] or [1, 2] become links to the matching source when
// the caller passes sources. A number with no matching source is dropped when
// sources exist (the model invented it); with no sources at all it stays a
// styled span. Only prose is touched: code blocks and inline code go through
// different rules and are left alone.
md.renderer.rules.text = (tokens, index, options, env) => {
  const sources = Array.isArray(env?.sources) ? env.sources : [];
  return md.utils.escapeHtml(tokens[index].content).replace(CITATION, (match, list, offset, whole) => {
    // `items[0]` is code-like prose: leave it alone unless it resolves.
    const glued = /[\p{L}\p{N}_]/u.test(whole[offset - 1] || "");
    const parts = list.split(/\s*[,;，、]\s*/).map((number) => {
      if (!sources.length) return `<span class="ask-tab__cite">[${number}]</span>`;
      const source = sources.find((entry) => String(entry.n) === String(Number(number)));
      if (!source || !/^https?:|^\//.test(source.url || "")) return null;
      return citationLink(Number(number), source);
    });
    if (parts.every((part) => part === null)) return glued ? match : "";
    return parts.filter(Boolean).join("");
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

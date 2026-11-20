/**
 * Markdown rendering for Ask TAB answers.
 *
 * Uses markdown-it — the same parser VitePress already renders these docs with —
 * instead of a hand-written regex pass, with raw HTML disabled so a model
 * response can never inject markup.
 */
import MarkdownIt from "markdown-it";

const md = new MarkdownIt({
  html: false,
  linkify: true,
  breaks: true
});

// Citations like [1] become a styled span, but only in prose: code blocks and
// inline code go through different rules and are left alone.
md.renderer.rules.text = (tokens, index) =>
  md.utils
    .escapeHtml(tokens[index].content)
    .replace(/\[(\d{1,2})\]/g, '<span class="ask-tab__cite">[$1]</span>');

// Model output can contain links. Anything absolute opens in a new tab without
// handing the opener over; markdown-it already refuses javascript: and data:.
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

export function renderMarkdown(text) {
  return md.render(String(text || ""));
}

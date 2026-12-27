import { readFile } from "node:fs/promises";
import path from "node:path";
import { SITE } from "./site-constants.js";

const EXCLUDED = new Set(["404.md"]);
const PRIVATE_PREFIXES = ["admin/"];

/** Pages that are part of the site but not part of the public documentation. */
export function isPublicPage(page) {
  return !EXCLUDED.has(page) && !PRIVATE_PREFIXES.some((prefix) => page.startsWith(prefix));
}

export function stripFrontmatter(source) {
  return source.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, "").trim();
}

export function pageTitle(source, fallback) {
  const fm = source.match(/^---\r?\n[\s\S]*?^title:\s*"?([^"\r\n]+?)"?\s*$/m);
  if (fm) return fm[1];
  const h1 = source.match(/^#\s+(.+)$/m);
  return h1 ? h1[1].trim() : fallback;
}

/**
 * Builds /llms-full.txt: every public page as Markdown, in site order, each
 * preceded by its canonical URL. Agents can ingest the whole documentation in
 * one request instead of crawling page by page.
 */
export async function buildLlmsFull(srcDir, pages) {
  const sections = [];
  for (const page of pages.filter(isPublicPage)) {
    const source = await readFile(path.join(srcDir, page), "utf8");
    const clean = page === "index.md" ? "" : page.replace(/\.md$/, "").replace(/\/index$/, "");
    const url = clean ? `${SITE}/${clean}` : `${SITE}/`;
    const title = pageTitle(source, clean || "Home");
    sections.push(`## ${title}\n\nSource: ${url}\n\n${stripFrontmatter(source)}`);
  }
  return [
    "# The Ace Base Documentation (full text)",
    "",
    `> Complete Markdown of ${SITE}. For a short index see ${SITE}/llms.txt.`,
    "",
    sections.join("\n\n---\n\n"),
    ""
  ].join("\n");
}

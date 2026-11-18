#!/usr/bin/env node
/**
 * Builds the retrieval index for ACE Assistant.
 *
 * Walks every Markdown page under docs/, splits it into heading-scoped chunks
 * and writes docs/public/assistant-index.json. The file is a static asset of
 * the site, so the serverless endpoint can load it without a database.
 *
 * Usage:
 *   node scripts/build-assistant-index.mjs           # write the index
 *   node scripts/build-assistant-index.mjs --check   # fail if the index is stale
 */
import { readdirSync, readFileSync, writeFileSync, statSync, existsSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(HERE, "..");
const DEFAULT_DOCS_DIR = path.join(REPO_ROOT, "docs");
const OUTPUT_FILE = path.join(DEFAULT_DOCS_DIR, "public", "assistant-index.json");

const SKIP_DIRS = new Set([".vitepress", "public", "node_modules", "dist"]);
const MAX_CHUNK_CHARS = 1800;
const MIN_CHUNK_CHARS = 40;

/** Markdown file path -> site route, matching cleanUrls. */
export function routeForFile(relativePath) {
  const withoutExt = relativePath.replace(/\\/g, "/").replace(/\.md$/, "");
  const parts = withoutExt.split("/");
  if (parts[parts.length - 1] === "index") parts.pop();
  return "/" + parts.join("/");
}

/**
 * Heading text -> anchor id. Mirrors the slugger VitePress uses for heading
 * anchors (NFKD, punctuation to dashes, leading digit prefixed) so generated
 * deep links land on the right section.
 */
export function slugify(text) {
  return String(text)
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[\u0000-\u001f]/g, "")
    .replace(/[\s~`!@#$%^&*()\-_+=[\]{}|\\;:"'<>,.?/]+/g, "-")
    .replace(/-{2,}/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/^(\d)/, "_$1")
    .toLowerCase();
}

function parseFrontmatter(source) {
  const data = {};
  if (!source.startsWith("---")) return { data, body: source };
  const end = source.indexOf("\n---", 3);
  if (end === -1) return { data, body: source };
  const raw = source.slice(3, end);
  const body = source.slice(source.indexOf("\n", end + 1) + 1);
  for (const line of raw.split("\n")) {
    const match = /^([A-Za-z0-9_-]+)\s*:\s*(.*)$/.exec(line.trim());
    if (!match) continue;
    let value = match[2].trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    data[match[1]] = value;
  }
  return { data, body };
}

/** Strips Markdown noise from prose lines, keeping code fences untouched. */
function cleanProseLine(line) {
  return line
    .replace(/<!--.*?-->/g, "")
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]+)\]\[[^\]]*\]/g, "$1")
    .replace(/<\/?[A-Za-z][^>]*>/g, "")
    .replace(/\{[^{}]*\}/g, "")
    .replace(/`/g, "")
    .replace(/\*\*/g, "")
    .replace(/^\s*>\s?/, "")
    .replace(/^\s*[-*+]\s+\[[ xX]\]\s+/, "")
    .replace(/\s+/g, " ")
    .trim();
}

function splitLongText(text) {
  if (text.length <= MAX_CHUNK_CHARS) return [text];
  const paragraphs = text.split(/\n{2,}/);
  const parts = [];
  let current = "";
  for (const paragraph of paragraphs) {
    if (current && current.length + paragraph.length + 2 > MAX_CHUNK_CHARS) {
      parts.push(current);
      current = paragraph;
    } else {
      current = current ? `${current}\n\n${paragraph}` : paragraph;
    }
  }
  if (current) parts.push(current);
  return parts;
}

/**
 * Splits a Markdown body into chunks scoped to their nearest H2/H3 heading.
 * Returns [{ heading, level, anchor, text }].
 */
export function chunkMarkdown(body, pageTitle) {
  const lines = body.split("\n");
  const chunks = [];
  const seenAnchors = new Map();
  let inFence = false;
  let heading = pageTitle;
  let anchor = "";
  let level = 1;
  let buffer = [];

  const flush = () => {
    const text = buffer.join("\n").replace(/\n{3,}/g, "\n\n").trim();
    buffer = [];
    if (text.length < MIN_CHUNK_CHARS) return;
    for (const part of splitLongText(text)) {
      chunks.push({ heading, level, anchor, text: part.trim() });
    }
  };

  for (const line of lines) {
    if (/^\s*(```|~~~)/.test(line)) {
      inFence = !inFence;
      buffer.push(line.trimEnd());
      continue;
    }
    if (inFence) {
      buffer.push(line.trimEnd());
      continue;
    }
    if (/^\s*:::\s*\w*/.test(line)) continue;
    const headingMatch = /^(#{1,4})\s+(.+?)\s*#*\s*$/.exec(line);
    if (headingMatch) {
      const depth = headingMatch[1].length;
      if (depth <= 3) {
        flush();
        const text = headingMatch[2].replace(/`/g, "").trim();
        if (depth > 1) {
          const base = slugify(text);
          const count = seenAnchors.get(base) || 0;
          seenAnchors.set(base, count + 1);
          anchor = `#${count === 0 ? base : `${base}-${count}`}`;
          heading = text;
          level = depth;
        } else {
          anchor = "";
          heading = text || pageTitle;
          level = 1;
        }
      }
      continue;
    }
    const cleaned = cleanProseLine(line);
    buffer.push(cleaned);
  }
  flush();
  return chunks;
}

function walk(dir, rootDir, files = []) {
  for (const entry of readdirSync(dir)) {
    if (SKIP_DIRS.has(entry)) continue;
    const full = path.join(dir, entry);
    const stats = statSync(full);
    if (stats.isDirectory()) walk(full, rootDir, files);
    else if (entry.endsWith(".md")) files.push(path.relative(rootDir, full));
  }
  return files.sort();
}

/**
 * Builds the full index object. Pure: same input -> same output apart from
 * generatedAt, so tests can assert on the structure.
 */
export function buildIndex({ docsDir = DEFAULT_DOCS_DIR, site = "https://docs.ace-base.cc" } = {}) {
  const pages = [];
  const chunks = [];

  for (const relativePath of walk(docsDir, docsDir)) {
    const source = readFileSync(path.join(docsDir, relativePath), "utf8");
    const { data, body } = parseFrontmatter(source);
    if (data.assistant === "false") continue;

    const route = routeForFile(relativePath);
    const title = data.title || route;
    const description = data.description || "";
    pages.push({ path: route, title, description });

    const pageChunks = chunkMarkdown(body, title);
    pageChunks.forEach((chunk, position) => {
      chunks.push({
        id: `${route}#${position}`,
        path: route,
        url: `${site}${route}${chunk.anchor}`,
        title,
        description,
        heading: chunk.heading,
        anchor: chunk.anchor,
        level: chunk.level,
        text: chunk.text
      });
    });
  }

  return {
    version: 1,
    generatedAt: new Date().toISOString(),
    site,
    pages,
    chunks
  };
}

function main() {
  const check = process.argv.includes("--check");
  const index = buildIndex();
  const payload = `${JSON.stringify(index, null, 2)}\n`;

  if (check) {
    if (!existsSync(OUTPUT_FILE)) {
      console.error("assistant-index.json is missing; run npm run index:assistant");
      process.exit(1);
    }
    if (readFileSync(OUTPUT_FILE, "utf8") !== payload) {
      console.error("assistant-index.json is stale; run npm run index:assistant");
      process.exit(1);
    }
    console.log("assistant-index.json is up to date");
    return;
  }

  mkdirSync(path.dirname(OUTPUT_FILE), { recursive: true });
  writeFileSync(OUTPUT_FILE, payload, "utf8");
  console.log(
    `assistant index: ${index.pages.length} pages, ${index.chunks.length} chunks, ${(
      Buffer.byteLength(payload) / 1024
    ).toFixed(1)} kB`
  );
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}

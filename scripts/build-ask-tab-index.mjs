#!/usr/bin/env node
/**
 * Builds the retrieval index for Ask TAB.
 *
 * Walks every Markdown page under docs/, splits it into heading-scoped chunks
 * and writes docs/public/ask-tab-index.json. The file is a static asset of
 * the site, so the serverless endpoint can load it without a database.
 *
 * Usage:
 *   node scripts/build-ask-tab-index.mjs           # write the index
 *   node scripts/build-ask-tab-index.mjs --check   # fail if the index is stale
 */
import { readdirSync, readFileSync, writeFileSync, statSync, existsSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(HERE, "..");
const DEFAULT_DOCS_DIR = path.join(REPO_ROOT, "docs");
const OUTPUT_FILE = path.join(DEFAULT_DOCS_DIR, "public", "ask-tab-index.json");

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

/**
 * Groups Markdown into atomic blocks: a fenced code sample or a table stays in
 * one piece, because splitting either produces chunks that read like corruption
 * and retrieve badly.
 */
function toBlocks(text) {
  const lines = text.split("\n");
  const blocks = [];
  let buffer = [];
  let inFence = false;
  const push = () => {
    if (buffer.length) {
      blocks.push(buffer.join("\n"));
      buffer = [];
    }
  };
  for (let position = 0; position < lines.length; position += 1) {
    const line = lines[position];
    if (/^\s*(```|~~~)/.test(line)) {
      buffer.push(line);
      inFence = !inFence;
      if (!inFence) push();
      continue;
    }
    if (inFence) {
      buffer.push(line);
      continue;
    }
    if (!line.trim()) {
      push();
      continue;
    }
    buffer.push(line);
  }
  push();
  return blocks;
}

function splitLongText(text) {
  if (text.length <= MAX_CHUNK_CHARS) return [text];

  const parts = [];
  let current = "";
  for (const block of toBlocks(text)) {
    const candidate = current ? `${current}\n\n${block}` : block;
    if (current && candidate.length > MAX_CHUNK_CHARS) {
      parts.push(current);
      current = block;
    } else {
      current = candidate;
    }
  }
  if (current) parts.push(current);

  // Only a single block bigger than the cap (a very long code sample) is split
  // further, and then only on line boundaries.
  // Only a single block bigger than the cap is split further. A fenced code
  // sample is split with the fence re-opened and re-closed on every piece, so
  // no chunk ever contains half a code block.
  return parts.flatMap((part) => {
    if (part.length <= MAX_CHUNK_CHARS) return [part];
    const lines = part.split("\n");
    const fenced = /^\s*(```|~~~)/.test(lines[0]) && /^\s*(```|~~~)\s*$/.test(lines[lines.length - 1]);

    if (fenced) {
      const open = lines[0];
      const close = lines[lines.length - 1];
      const budget = Math.max(200, MAX_CHUNK_CHARS - open.length - close.length - 2);
      const pieces = [];
      let current = [];
      let length = 0;
      for (const line of lines.slice(1, -1)) {
        if (current.length && length + line.length + 1 > budget) {
          pieces.push(current);
          current = [];
          length = 0;
        }
        current.push(line);
        length += line.length + 1;
      }
      if (current.length) pieces.push(current);
      return pieces.map((piece) => [open, ...piece, close].join("\n"));
    }

    const out = [];
    let chunk = "";
    for (const line of lines) {
      if (chunk && chunk.length + line.length + 1 > MAX_CHUNK_CHARS) {
        out.push(chunk);
        chunk = line;
      } else {
        chunk = chunk ? `${chunk}\n${line}` : line;
      }
    }
    if (chunk) out.push(chunk);
    return out;
  });
}

/**
 * Splits a Markdown body into chunks scoped to their nearest H2/H3 heading.
 * Returns [{ heading, level, anchor, text }].
 */
export function chunkMarkdown(body, pageTitle) {
  // Comments can span lines, so they are removed before anything else.
  const lines = body.replace(/<!--[\s\S]*?-->/g, "").split("\n");
  const chunks = [];
  const seenAnchors = new Map();
  let inFence = false;
  let heading = pageTitle;
  let anchor = "";
  let level = 1;
  let parent = "";
  let buffer = [];

  const flush = () => {
    const text = buffer.join("\n").replace(/\n{3,}/g, "\n\n").trim();
    buffer = [];
    if (text.length < MIN_CHUNK_CHARS) return;
    for (const part of splitLongText(text)) {
      chunks.push({ heading, level, anchor, text: part.trim(), ...(level === 3 && parent ? { parent } : {}) });
    }
  };

  for (let position = 0; position < lines.length; position += 1) {
    const line = lines[position];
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

    // Setext headings: text underlined with === or --- is an H1 or H2 in
    // Markdown, and VitePress anchors it, so it has to end a chunk too.
    const underline = lines[position + 1] ? /^ {0,3}(=+|-+)\s*$/.exec(lines[position + 1]) : null;
    if (
      underline &&
      line.trim() &&
      !/^\s*([-*+>#|]|\d+\.)\s/.test(line) &&
      !/^\s*(```|~~~)/.test(line)
    ) {
      flush();
      const text = line.replace(/`/g, "").trim();
      const setextLevel = underline[1].startsWith("=") ? 1 : 2;
      if (setextLevel === 1) {
        anchor = "";
        heading = text || pageTitle;
        level = 1;
      } else {
        const base = slugify(text);
        const count = seenAnchors.get(base) || 0;
        seenAnchors.set(base, count + 1);
        anchor = `#${count === 0 ? base : `${base}-${count}`}`;
        heading = text;
        level = 2;
      }
      position += 1;
      continue;
    }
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
          if (depth === 2) parent = text;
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
    if (data.askTab === "false") continue;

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
        ...(chunk.parent ? { parent: chunk.parent } : {}),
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
      console.error("ask-tab-index.json is missing; run npm run index:ask-tab");
      process.exit(1);
    }
    // generatedAt changes on every run, so it is excluded from the comparison.
    const withoutTimestamp = (value) => {
      const { generatedAt, ...rest } = JSON.parse(value);
      return JSON.stringify(rest);
    };
    if (withoutTimestamp(readFileSync(OUTPUT_FILE, "utf8")) !== withoutTimestamp(payload)) {
      console.error("ask-tab-index.json is stale; run npm run index:ask-tab");
      process.exit(1);
    }
    console.log("ask-tab-index.json is up to date");
    return;
  }

  mkdirSync(path.dirname(OUTPUT_FILE), { recursive: true });
  writeFileSync(OUTPUT_FILE, payload, "utf8");
  console.log(
    `ask-tab index: ${index.pages.length} pages, ${index.chunks.length} chunks, ${(
      Buffer.byteLength(payload) / 1024
    ).toFixed(1)} kB`
  );
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}

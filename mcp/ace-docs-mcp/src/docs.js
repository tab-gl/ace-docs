import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

export const SITE_URL = "https://docs.ace-base.cc";
const SKIP_DIRS = new Set([".vitepress", "public", "node_modules", "dist"]);

export function parseFrontmatter(source) {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) return { data: {}, body: source };
  const data = {};
  for (const line of match[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z_][\w-]*)\s*:\s*(.*)$/);
    if (!kv) continue;
    let value = kv[2].trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    data[kv[1]] = value;
  }
  return { data, body: source.slice(match[0].length) };
}

export function pageId(relPath) {
  return relPath.replace(/\\/g, "/").replace(/\.md$/, "").replace(/(^|\/)index$/, "").replace(/^\/+|\/+$/g, "");
}

export function pageUrl(id) {
  return id ? `${SITE_URL}/${id}` : `${SITE_URL}/`;
}

export function firstHeading(body) {
  const match = body.match(/^#\s+(.+)$/m);
  return match ? match[1].trim() : null;
}

export async function walkMarkdown(root, dir = root) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name) || entry.name.startsWith(".")) continue;
      files.push(...(await walkMarkdown(root, path.join(dir, entry.name))));
    } else if (entry.isFile() && entry.name.endsWith(".md")) {
      files.push(path.relative(root, path.join(dir, entry.name)).split(path.sep).join("/"));
    }
  }
  return files.sort();
}

export async function loadDocs(root) {
  const files = await walkMarkdown(root);
  const pages = [];
  for (const rel of files) {
    const source = await readFile(path.join(root, rel), "utf8");
    const { data, body } = parseFrontmatter(source);
    const id = pageId(rel);
    pages.push({
      id,
      path: rel,
      url: pageUrl(id),
      title: data.title || firstHeading(body) || id || "Home",
      description: data.description || "",
      body
    });
  }
  return pages;
}

export function normalizePageRef(input) {
  let ref = String(input ?? "").trim();
  try {
    if (/^https?:\/\//i.test(ref)) ref = new URL(ref).pathname;
  } catch {
    return "";
  }
  ref = ref.replace(/\\/g, "/").replace(/^\/+|\/+$/g, "").replace(/\.md$/, "");
  if (ref === "index") ref = "";
  return ref;
}

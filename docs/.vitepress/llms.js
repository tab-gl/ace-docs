/**
 * AI discovery layer for the Ace Base documentation.
 *
 * Source of truth for:
 *   - the ordered list of documentation pages
 *   - the per-page Markdown representation (served as `<page>.md`)
 *   - the combined `llms-full.txt`
 *   - validation of `llms.txt`, `robots.txt` and page metadata
 *
 * The curated index in `docs/public/llms.txt` is hand-written and stays that way;
 * this module checks that it never drifts from the actual page set.
 */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { DOCS_PATHS, PROJECTS, SITE } from "./site-constants.js";

export const DOCS_ROOT = fileURLToPath(new URL("..", import.meta.url));
export const REPO_URL = "https://github.com/tab-gl/ace-docs";

const SKIP_DIRS = new Set([".vitepress", "public", "node_modules", "dist"]);

/** Endpoints that exist without a backing Markdown page. */
export const STATIC_ENDPOINTS = Object.freeze([
  "/llms.txt",
  "/llms-full.txt",
  "/sitemap.xml",
  "/robots.txt"
]);

/** Every Markdown source file under docs/, sorted for stable output. */
export function listMarkdownFiles(root = DOCS_ROOT) {
  const files = [];
  const walk = (dir) => {
    const entries = readdirSync(dir, { withFileTypes: true })
      .sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      if (entry.isDirectory()) {
        if (!SKIP_DIRS.has(entry.name)) walk(join(dir, entry.name));
      } else if (entry.name.endsWith(".md")) {
        files.push(join(dir, entry.name));
      }
    }
  };
  walk(root);
  return files;
}

/** `/about.md` -> `/about`; `index.md` -> `/` (VitePress cleanUrls). */
export function routeForFile(root, file) {
  const clean = relative(root, file).split(sep).join("/")
    .replace(/\.md$/, "")
    .replace(/(^|\/)index$/, "");
  return clean ? `/${clean}` : "/";
}

/** `/` -> `/index.md`; `/projects/typace` -> `/projects/typace.md`. */
export function markdownPathForRoute(route) {
  return route === "/" ? "/index.md" : `${route}.md`;
}

/** Reading order: home, about, projects, then the sidebar project order. */
export function orderedRoutes(root = DOCS_ROOT) {
  const routes = listMarkdownFiles(root).map((file) => routeForFile(root, file));
  const preferred = [
    DOCS_PATHS.home,
    DOCS_PATHS.about,
    DOCS_PATHS.projects,
    ...PROJECTS.flatMap((project) => project.items.map((item) => item.link)),
    "/projects/aid-cli"
  ];

  const seen = new Set();
  const ordered = [];
  for (const route of preferred) {
    if (routes.includes(route) && !seen.has(route)) {
      seen.add(route);
      ordered.push(route);
    }
  }
  for (const route of routes) {
    if (!seen.has(route)) {
      seen.add(route);
      ordered.push(route);
    }
  }
  return ordered;
}

/** Minimal YAML front matter split — enough for flat `key: "value"` entries. */
export function splitFrontMatter(raw) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(raw);
  if (!match) return { data: {}, body: raw };

  const data = {};
  for (const line of match[1].split(/\r?\n/)) {
    const entry = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(line);
    if (!entry) continue;
    let value = entry[2].trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (value) data[entry[1]] = value;
  }
  return { data, body: raw.slice(match[0].length) };
}

/** Turn root-relative links into absolute URLs so extracted text stays usable. */
export function absolutizeLinks(markdown, site = SITE) {
  return markdown
    .split(/(^```[\s\S]*?^```)/m)
    .map((chunk, index) => {
      if (index % 2 === 1) return chunk; // fenced code block, leave untouched
      return chunk
        .replace(/\]\(\/(?!\/)([^)\s]*)\)/g, (_all, path) => `](${site}/${path.replace(/^\/+/, "")})`)
        .replace(/\]\(\/(?=\))/g, `](${site}/)`);
    })
    .join("");
}

/** Page title fallback for pages that use a custom layout (the home page). */
export function pageTitle(data, route) {
  return data.title || (route === "/" ? "The Ace Base Documentation" : route);
}

/** Header comment placed at the top of every served Markdown page. */
export function markdownHeader({ route, title, description, sourcePath }) {
  const canonical = route === "/" ? `${SITE}/` : `${SITE}${route}`;
  const lines = [
    "<!--",
    `canonical: ${canonical}`,
    `title: ${title}`,
    `source: ${REPO_URL}/blob/main/${sourcePath}`
  ];
  if (description) lines.push(`description: ${description}`);
  lines.push("-->", "", "");
  return lines.join("\n");
}

/** One page as served at `<route>.md`. */
export function renderMarkdownPage(root, route, file, site = SITE) {
  const raw = readFileSync(file, "utf8");
  const { data, body } = splitFrontMatter(raw);
  const sourcePath = relative(root, file).split(sep).join("/");
  const header = markdownHeader({
    route,
    title: pageTitle(data, route),
    description: data.description,
    sourcePath
  });
  const content = absolutizeLinks(body.trim(), site);
  return `${header}${content}\n`;
}

/** The combined `llms-full.txt`. */
export function buildLlmsFull(root = DOCS_ROOT, site = SITE) {
  const sections = [
    "# The Ace Base Documentation — Full Text",
    "",
    "> Every page of the Ace Base documentation in one file, in reading order.",
    `> Canonical site: ${site}/`,
    `> Individual pages: append .md to any page URL (for example ${site}/about.md).`,
    `> Page index: ${site}/llms.txt`,
    `> Source repository: ${REPO_URL}`,
    ""
  ];

  for (const route of orderedRoutes(root)) {
    const file = join(root, route === "/" ? "index.md" : `${route.replace(/^\//, "")}.md`);
    const raw = readFileSync(file, "utf8");
    const { data, body } = splitFrontMatter(raw);
    const canonical = route === "/" ? `${site}/` : `${site}${route}`;

    sections.push(
      "---",
      "",
      `# ${pageTitle(data, route)}`,
      "",
      `- Canonical: ${canonical}`,
      `- Markdown: ${site}${markdownPathForRoute(route)}`
    );
    if (data.description) sections.push(`- Description: ${data.description}`);
    sections.push("", absolutizeLinks(body.trim(), site), "");
  }

  return `${sections.join("\n").trimEnd()}\n`;
}

/** All malformed markdown links in a text block, as line numbers. */
function malformedLinkLines(text) {
  const bad = [];
  text.split(/\r?\n/).forEach((line, index) => {
    let cursor = 0;
    while ((cursor = line.indexOf("](", cursor)) !== -1) {
      const close = line.indexOf(")", cursor + 2);
      const nextOpen = line.indexOf("[", cursor + 2);
      if (close === -1 || (nextOpen !== -1 && nextOpen < close)) bad.push(index + 1);
      cursor += 2;
    }
  });
  return bad;
}

function collectLinks(text) {
  const links = [];
  const pattern = /\[([^\[\]]*)\]\(([^)\s]+)\)/g;
  let match;
  while ((match = pattern.exec(text)) !== null) {
    links.push({ text: match[1], url: match[2], index: match.index });
  }
  return links;
}

/**
 * Validate the curated `llms.txt` and `robots.txt` against the real page set.
 * Returns an array of human-readable problems; empty means healthy.
 */
export function validateDiscoveryLayer(root = DOCS_ROOT, site = SITE) {
  const errors = [];
  const llmsPath = join(root, "public", "llms.txt");
  const robotsPath = join(root, "public", "robots.txt");

  for (const path of [llmsPath, robotsPath]) {
    if (!existsSync(path)) errors.push(`missing required file: ${path}`);
  }
  if (errors.length) return errors;

  const llms = readFileSync(llmsPath, "utf8");
  const robots = readFileSync(robotsPath, "utf8");
  const routes = orderedRoutes(root);

  // Structure
  for (const heading of [
    "# The Ace Base Documentation",
    "## Start Here",
    "## Machine-Readable Endpoints",
    "## Organization",
    "## Retrieval Guidance"
  ]) {
    if (!llms.includes(heading)) errors.push(`llms.txt is missing the heading "${heading}"`);
  }

  // Link syntax: catches unclosed parens and half-edited bullets.
  for (const line of malformedLinkLines(llms)) {
    errors.push(`llms.txt line ${line}: malformed Markdown link`);
  }

  // Every bullet that carries a single link must also describe it.
  llms.split(/\r?\n/).forEach((line, index) => {
    if (!/^\s*-\s+\[[^\]]+\]\(/.test(line)) return;
    const linkCount = (line.match(/\]\(/g) || []).length;
    if (linkCount !== 1) return;
    if (!/^\s*-\s+\[[^\]]+\]\(https?:\/\/[^)\s]+\):\s*\S/.test(line)) {
      errors.push(`llms.txt line ${index + 1}: link needs a "): description" suffix`);
    }
  });

  // Coverage: every page is discoverable from llms.txt.
  const knownRoutes = new Set(routes);
  for (const route of routes) {
    const needle = route === "/" ? `](${site}/)` : `](${site}${route})`;
    if (!llms.includes(needle)) {
      errors.push(`llms.txt does not list the page ${route === "/" ? "/" : route}`);
    }
  }

  // No dead internal links, no duplicates.
  const seen = new Set();
  for (const link of collectLinks(llms)) {
    if (link.url.startsWith(site)) {
      const path = link.url.slice(site.length) || "/";
      const bare = path.replace(/\.md$/, "");
      const ok = STATIC_ENDPOINTS.includes(path) || knownRoutes.has(bare) || knownRoutes.has(path);
      if (!ok) errors.push(`llms.txt links to ${link.url}, which is not a documentation page`);
    }
    if (seen.has(link.url)) {
      errors.push(`llms.txt lists ${link.url} more than once`);
    }
    seen.add(link.url);
  }

  // robots.txt must point at the sitemap and allow the public docs.
  if (!robots.includes(`Sitemap: ${site}/sitemap.xml`)) {
    errors.push(`robots.txt must declare "Sitemap: ${site}/sitemap.xml"`);
  }
  if (!/User-agent:\s*\*\s*\n\s*Allow:\s*\//.test(robots)) {
    errors.push("robots.txt must allow general crawlers (`User-agent: *` + `Allow: /`)");
  }

  // Page metadata feeds the Markdown headers and llms-full.txt.
  for (const file of listMarkdownFiles(root)) {
    const { data } = splitFrontMatter(readFileSync(file, "utf8"));
    const route = routeForFile(root, file);
    if (!data.title && route !== "/") {
      errors.push(`${relative(root, file)}: missing front matter title`);
    }
    if (!data.description) {
      errors.push(`${relative(root, file)}: missing front matter description`);
    }
  }

  return errors;
}

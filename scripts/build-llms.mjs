#!/usr/bin/env node
/**
 * Post-build step: writes and verifies the AI discovery artifacts in the
 * VitePress output.
 *
 *   dist/llms-full.txt          every page in one Markdown file
 *   dist/<route>.md             one Markdown file per page
 *
 * `llms.txt` and `robots.txt` come from docs/public and are copied by VitePress;
 * this script verifies that they, and the sitemap, actually landed and match
 * the source tree. Any failure exits non-zero and fails the build.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  DOCS_ROOT,
  STATIC_ENDPOINTS,
  buildLlmsFull,
  markdownPathForRoute,
  orderedRoutes,
  renderMarkdownPage,
  validateDiscoveryLayer
} from "../docs/.vitepress/llms.js";

const DIST = fileURLToPath(new URL("../docs/.vitepress/dist/", import.meta.url));
const SITE = (process.env.VITEPRESS_SITE || "https://docs.ace-base.cc").replace(/\/+$/, "");
const MIN_PAGE_BYTES = 300;

const failures = [];

function check(condition, message) {
  if (!condition) failures.push(message);
}

if (!existsSync(DIST)) {
  console.error("✗ docs/.vitepress/dist is missing — run this after `vitepress build docs`.");
  process.exit(1);
}

// 1. Source-level checks: curated index, robots policy, page metadata.
const problems = validateDiscoveryLayer(DOCS_ROOT, SITE);
if (problems.length) {
  console.error("✗ AI discovery layer is inconsistent:\n");
  for (const problem of problems) console.error(`  - ${problem}`);
  process.exit(1);
}

const routes = orderedRoutes(DOCS_ROOT);

// 2. One Markdown file per page.
for (const route of routes) {
  const source = join(DOCS_ROOT, route === "/" ? "index.md" : `${route.replace(/^\//, "")}.md`);
  const target = join(DIST, markdownPathForRoute(route));
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, renderMarkdownPage(DOCS_ROOT, route, source, SITE));
}

// 3. The combined file.
const fullPath = join(DIST, "llms-full.txt");
writeFileSync(fullPath, buildLlmsFull(DOCS_ROOT, SITE));

// 4. Verify the static endpoints landed, byte-identical where they are copies.
for (const endpoint of STATIC_ENDPOINTS) {
  const file = join(DIST, endpoint.replace(/^\//, ""));
  check(existsSync(file), `expected ${endpoint} in the build output but it is missing`);
}

for (const name of ["llms.txt", "robots.txt"]) {
  const source = join(DOCS_ROOT, "public", name);
  const built = join(DIST, name);
  if (existsSync(built) && existsSync(source)) {
    check(
      readFileSync(source, "utf8") === readFileSync(built, "utf8"),
      `${name} in the build output differs from docs/public/${name}`
    );
  }
}

// 5. Verify the sitemap covers every page, and nothing else internal.
const sitemapPath = join(DIST, "sitemap.xml");
if (existsSync(sitemapPath)) {
  const sitemap = readFileSync(sitemapPath, "utf8");
  for (const route of routes) {
    const loc = route === "/" ? `${SITE}/` : `${SITE}${route}`;
    check(sitemap.includes(`<loc>${loc}</loc>`), `sitemap.xml is missing ${loc}`);
  }
  const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  check(new Set(locs).size === locs.length, "sitemap.xml contains duplicate <loc> entries");
  check(!locs.some((loc) => loc.endsWith(".md")), "sitemap.xml must not list Markdown endpoints");
}

// 6. Verify the generated Markdown is well formed.
let mdBytes = 0;
for (const route of routes) {
  const file = join(DIST, markdownPathForRoute(route));
  if (!existsSync(file)) {
    check(false, `missing Markdown page ${markdownPathForRoute(route)}`);
    continue;
  }
  const markdown = readFileSync(file, "utf8");
  const canonical = route === "/" ? `${SITE}/` : `${SITE}${route}`;
  mdBytes += markdown.length;
  check(markdown.startsWith("<!--\ncanonical: "), `${route}: Markdown is missing its canonical header`);
  check(markdown.includes(`canonical: ${canonical}\n`), `${route}: wrong canonical in Markdown header`);
  check(markdown.length >= MIN_PAGE_BYTES, `${route}: Markdown page is suspiciously small`);
  check(!/^---\n(title|description|layout):/m.test(markdown), `${route}: front matter leaked into Markdown`);
  check(!/\]\(\/(?!\/)/.test(markdown), `${route}: root-relative link left in Markdown`);
}

// 7. Verify llms-full.txt.
const full = existsSync(fullPath) ? readFileSync(fullPath, "utf8") : "";
check(full.length > 1000, "llms-full.txt is empty or truncated");
for (const route of routes) {
  const canonical = route === "/" ? `${SITE}/` : `${SITE}${route}`;
  const occurrences = full.split(`- Canonical: ${canonical}\n`).length - 1;
  check(occurrences === 1, `llms-full.txt should contain ${canonical} exactly once (found ${occurrences})`);
}
check(!/\]\(\/(?!\/)/.test(full), "llms-full.txt still contains root-relative links");

if (failures.length) {
  console.error("✗ AI discovery artifacts failed verification:\n");
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exit(1);
}

// 8. Report.
console.log(`✓ llms.txt, robots.txt and sitemap.xml present and in sync (${routes.length} pages)`);
console.log(`✓ llms-full.txt written (${(full.length / 1024).toFixed(1)} KB)`);
console.log(`✓ ${routes.length} Markdown pages written (${(mdBytes / 1024).toFixed(1)} KB)`);
for (const route of routes) console.log(`    ${SITE}${markdownPathForRoute(route)}`);

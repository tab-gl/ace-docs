#!/usr/bin/env node
/**
 * Post-build step: writes the AI discovery artifacts into the VitePress output.
 *
 *   dist/llms-full.txt          every page in one Markdown file
 *   dist/<route>.md             one Markdown file per page
 *
 * `llms.txt` and `robots.txt` come from docs/public and are copied by VitePress;
 * this script only verifies that they, and the sitemap, actually landed.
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

function fail(message) {
  console.error(`\n✗ ${message}`);
  process.exit(1);
}

if (!existsSync(DIST)) {
  fail("docs/.vitepress/dist is missing — run this after `vitepress build docs`.");
}

// 1. Source-level checks: curated index, robots policy, page metadata.
const problems = validateDiscoveryLayer(DOCS_ROOT, SITE);
if (problems.length) {
  console.error("✗ AI discovery layer is inconsistent:\n");
  for (const problem of problems) console.error(`  - ${problem}`);
  process.exit(1);
}

// 2. One Markdown file per page.
const routes = orderedRoutes(DOCS_ROOT);
for (const route of routes) {
  const source = join(DOCS_ROOT, route === "/" ? "index.md" : `${route.replace(/^\//, "")}.md`);
  const target = join(DIST, markdownPathForRoute(route));
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, renderMarkdownPage(DOCS_ROOT, route, source, SITE));
}

// 3. The combined file.
const fullPath = join(DIST, "llms-full.txt");
writeFileSync(fullPath, buildLlmsFull(DOCS_ROOT, SITE));

// 4. Verify the static endpoints and the sitemap are present and complete.
for (const endpoint of STATIC_ENDPOINTS) {
  const file = join(DIST, endpoint.replace(/^\//, ""));
  if (!existsSync(file)) fail(`expected ${endpoint} in the build output but it is missing.`);
}

const sitemap = readFileSync(join(DIST, "sitemap.xml"), "utf8");
const missing = routes.filter((route) => {
  const loc = route === "/" ? `${SITE}/` : `${SITE}${route}`;
  return !sitemap.includes(`<loc>${loc}</loc>`);
});
if (missing.length) fail(`sitemap.xml is missing: ${missing.join(", ")}`);

// 5. Report.
const fullBytes = readFileSync(fullPath, "utf8").length;
const mdBytes = routes.reduce(
  (total, route) => total + readFileSync(join(DIST, markdownPathForRoute(route)), "utf8").length,
  0
);
console.log(`✓ llms.txt, robots.txt and sitemap.xml present (${routes.length} pages)`);
console.log(`✓ llms-full.txt written (${(fullBytes / 1024).toFixed(1)} KB)`);
console.log(`✓ ${routes.length} Markdown pages written (${(mdBytes / 1024).toFixed(1)} KB)`);
for (const route of routes) console.log(`    ${SITE}${markdownPathForRoute(route)}`);

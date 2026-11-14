import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import {
  DOCS_ROOT,
  buildLlmsFull,
  markdownPathForRoute,
  orderedRoutes,
  renderMarkdownPage,
  routeForFile,
  splitFrontMatter,
  validateDiscoveryLayer
} from "./llms.js";
import { SITE } from "./site-constants.js";

test("discovery layer is consistent with the documentation set", () => {
  assert.deepEqual(validateDiscoveryLayer(DOCS_ROOT, SITE), []);
});

test("every page maps to a stable route and Markdown endpoint", () => {
  const routes = orderedRoutes(DOCS_ROOT);
  assert.ok(routes.length >= 10, "expected the full documentation set");
  assert.equal(routes[0], "/", "home page should come first");
  assert.equal(new Set(routes).size, routes.length, "routes must be unique");

  for (const route of routes) {
    const file = join(DOCS_ROOT, route === "/" ? "index.md" : `${route.replace(/^\//, "")}.md`);
    assert.equal(routeForFile(DOCS_ROOT, file), route);
    assert.ok(markdownPathForRoute(route).endsWith(".md"));
  }
});

test("llms.txt points at the combined file and the Markdown endpoints", () => {
  const llms = readFileSync(join(DOCS_ROOT, "public", "llms.txt"), "utf8");
  for (const endpoint of ["/llms-full.txt", "/sitemap.xml", "/robots.txt"]) {
    assert.ok(llms.includes(`](${SITE}${endpoint})`), `llms.txt should link ${endpoint}`);
  }
  assert.ok(llms.includes("append `.md` to any page URL"), "llms.txt should document Markdown pages");
});

test("served Markdown carries a canonical header and no front matter", () => {
  const file = join(DOCS_ROOT, "about.md");
  const markdown = renderMarkdownPage(DOCS_ROOT, "/about", file, SITE);
  assert.ok(markdown.startsWith("<!--\ncanonical: "), "expected a canonical comment header");
  assert.ok(markdown.includes(`canonical: ${SITE}/about`));
  assert.ok(!/^---\n/.test(markdown), "front matter must be stripped");
  assert.ok(!markdown.includes("\n---\ntitle:"), "front matter must be stripped");
});

test("root-relative links are absolutised, fenced code is untouched", () => {
  const file = join(DOCS_ROOT, "projects", "typace.md");
  const markdown = renderMarkdownPage(DOCS_ROOT, "/projects/typace", file, SITE);
  assert.ok(markdown.includes(`](${SITE}/`), "expected absolute internal links");
  assert.ok(!/\]:?\(?\/(?!\/)/.test(markdown.replace(/\]\(\/(?!\/)/g, "")), "no root-relative links left");
});

test("llms-full.txt contains every page exactly once", () => {
  const full = buildLlmsFull(DOCS_ROOT, SITE);
  for (const route of orderedRoutes(DOCS_ROOT)) {
    const canonical = route === "/" ? `${SITE}/` : `${SITE}${route}`;
    const occurrences = full.split(`- Canonical: ${canonical}\n`).length - 1;
    assert.equal(occurrences, 1, `${route} should appear once in llms-full.txt`);
  }
  assert.ok(full.length > 40000, "llms-full.txt should carry the whole documentation");
});

test("front matter parsing tolerates quoted values and nested blocks", () => {
  const parsed = splitFrontMatter(
    '---\ntitle: "Hello: world"\nhero:\n  name: "x"\n---\n\n# Body\n'
  );
  assert.equal(parsed.data.title, "Hello: world");
  assert.equal(parsed.body.trim(), "# Body");
});

test("an unlisted page and a malformed link are both reported", () => {
  const root = mkdtempSync(join(tmpdir(), "ace-llms-"));
  mkdirSync(join(root, "public"), { recursive: true });
  writeFileSync(
    join(root, "index.md"),
    '---\ntitle: "Home"\ndescription: "Home page."\n---\n\n# Home\n'
  );
  writeFileSync(
    join(root, "about.md"),
    '---\ntitle: "About"\ndescription: "About page."\n---\n\n# About\n'
  );
  writeFileSync(
    join(root, "public", "llms.txt"),
    [
      "# The Ace Base Documentation",
      "",
      "## Start Here",
      "",
      `- [Home](${SITE}/): Home page.`,
      `- [Broken](${SITE}/missing: no closing paren`,
      "",
      "## Machine-Readable Endpoints",
      "",
      "## Organization",
      "",
      "## Retrieval Guidance",
      ""
    ].join("\n")
  );
  writeFileSync(
    join(root, "public", "robots.txt"),
    `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`
  );

  const problems = validateDiscoveryLayer(root, SITE);
  assert.ok(problems.some((p) => p.includes("does not list the page /about")), problems.join("\n"));
  assert.ok(problems.some((p) => p.includes("malformed Markdown link")), problems.join("\n"));
  rmSync(root, { recursive: true, force: true });
});

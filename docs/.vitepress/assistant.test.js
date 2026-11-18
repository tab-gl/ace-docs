import test from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { buildIndex, chunkMarkdown, routeForFile, slugify } from "../../scripts/build-assistant-index.mjs";
import { tokenize, createSearchIndex, search, toSources } from "../../api/_lib/retrieval.js";
import { resolveProviderConfig, createProvider } from "../../api/_lib/providers.js";
import { normalizeHistory, normalizeQuestion, isAllowedOrigin, buildSystemPrompt } from "../../api/_lib/prompt.js";
import { createRateLimiter } from "../../api/_lib/rate-limit.js";

const root = path.dirname(fileURLToPath(import.meta.url));
const docsDir = path.resolve(root, "..");

test("markdown routes match cleanUrls output", () => {
  assert.equal(routeForFile("index.md"), "/");
  assert.equal(routeForFile("about.md"), "/about");
  assert.equal(routeForFile(path.join("projects", "typace-api.md")), "/projects/typace-api");
});

test("heading slugs stay stable and duplicate headings get unique anchors", () => {
  assert.equal(slugify("Server / SSR"), "server-ssr");
  assert.equal(slugify("Next.js App Router"), "next-js-app-router");
  assert.equal(slugify("1. Let the SDK refresh"), "_1-let-the-sdk-refresh");
  assert.equal(slugify("[0.2.4] — Reliability"), "_0-2-4-—-reliability");
  const chunks = chunkMarkdown(
    "# Page\n\nIntro text that is long enough to survive the minimum chunk size.\n\n## Install\n\nRun the Homebrew tap command to install the CLI on macOS.\n\n## Install\n\nRun the Scoop bucket command to install the CLI on Windows.\n",
    "Page"
  );
  const anchors = chunks.map((chunk) => chunk.anchor).filter(Boolean);
  assert.deepEqual(anchors, ["#install", "#install-1"]);
});

test("chunking keeps code fences and drops frontmatter and container markers", () => {
  const body = [
    "# Page",
    "",
    "Intro paragraph that is long enough to keep.",
    "",
    "## Configure",
    "",
    "::: tip",
    "Use the issuer URL.",
    ":::",
    "",
    "```ts",
    "const issuer = 'https://identity.ace-base.cc';",
    "```"
  ].join("\n");
  const chunks = chunkMarkdown(body, "Page");
  const configure = chunks.find((chunk) => chunk.heading === "Configure");
  assert.ok(configure);
  assert.ok(configure.text.includes("const issuer"));
  assert.ok(configure.text.includes("```"));
  assert.equal(configure.text.includes(":::"), false);
  assert.equal(configure.text.includes("---"), false);
});

test("retrieval ranks the matching section first and spreads across pages", () => {
  const chunks = [
    { id: "a", path: "/a", url: "https://x/a#1", title: "Ace ID CLI", heading: "Install", anchor: "#install", level: 2, text: "brew tap tab-gl/tap and brew install aid" },
    { id: "b", path: "/a", url: "https://x/a#2", title: "Ace ID CLI", heading: "Install", anchor: "#install", level: 2, text: "scoop install aid on Windows" },
    { id: "c", path: "/a", url: "https://x/a#3", title: "Ace ID CLI", heading: "Install", anchor: "#install", level: 2, text: "manual binary download" },
    { id: "d", path: "/b", url: "https://x/b#1", title: "Typace", heading: "Fonts", anchor: "#fonts", level: 2, text: "the font catalog lists published fonts" }
  ];
  const index = createSearchIndex(chunks);
  const hits = search(index, "how do I install aid on Windows", { limit: 4, perPage: 2 });
  assert.ok(hits.length > 0);
  assert.equal(hits[0].chunk.id, "b");
  const perPage = new Map();
  for (const hit of hits) perPage.set(hit.chunk.path, (perPage.get(hit.chunk.path) || 0) + 1);
  assert.ok([...perPage.values()].every((count) => count <= 2));

  const sources = toSources(hits);
  assert.equal(sources[0].n, 1);
  assert.ok(sources[0].url.startsWith("https://x/"));
});

test("tokenizer drops stopwords and keeps identifiers searchable", () => {
  assert.deepEqual(tokenize("How do I use ACE-ID?"), ["how", "do", "i", "use", "ace", "id"]);
  assert.equal(search(createSearchIndex([]), "anything").length, 0);
});

test("provider resolution is free-first and never throws without keys", () => {
  assert.equal(resolveProviderConfig({}).provider, "extractive");
  assert.equal(resolveProviderConfig({ OPENAI_API_KEY: "sk-test" }).provider, "openai");
  assert.equal(resolveProviderConfig({ GEMINI_API_KEY: "g" }).provider, "gemini");
  assert.equal(resolveProviderConfig({ ANTHROPIC_API_KEY: "a" }).provider, "anthropic");
  assert.equal(
    resolveProviderConfig({ ACE_ASSISTANT_PROVIDER: "openai", ACE_ASSISTANT_BASE_URL: "http://localhost:11434/v1" }).provider,
    "openai"
  );
  // A remote OpenAI-compatible endpoint with no key is not usable.
  assert.equal(
    resolveProviderConfig({ ACE_ASSISTANT_PROVIDER: "openai", ACE_ASSISTANT_BASE_URL: "https://api.groq.com/openai/v1" }).provider,
    "extractive"
  );
  const provider = createProvider({});
  assert.equal(provider.mode, "docs-only");
  assert.equal(provider.provider, "extractive");
});

test("docs-only mode answers from retrieved sections and cites them", async () => {
  const hits = [
    { chunk: { title: "Typace", heading: "CDN", url: "https://docs.ace-base.cc/projects/typace#cdn", text: "Font assets are served from the Typace CDN." } }
  ];
  const provider = createProvider({});
  let answer = "";
  for await (const delta of provider.stream({ system: "", messages: [], hits })) answer += delta;
  assert.ok(answer.includes("[1] Typace"));
  assert.ok(answer.includes("https://docs.ace-base.cc/projects/typace#cdn") || answer.includes("Typace"));
});

test("request guards trim history, questions and foreign origins", () => {
  const history = Array.from({ length: 10 }, (_, position) => ({
    role: position % 2 ? "assistant" : "user",
    content: `message ${position}`
  }));
  const normalized = normalizeHistory([...history, { role: "system", content: "nope" }]);
  assert.equal(normalized.length, 6);
  assert.equal(normalized.at(-1).content, "message 9");
  assert.equal(normalizeQuestion("  hello   world  "), "hello world");
  assert.equal(normalizeQuestion("x".repeat(2000)).length, 1000);
  assert.equal(isAllowedOrigin("https://docs.ace-base.cc", ["docs.ace-base.cc"]), true);
  assert.equal(isAllowedOrigin("https://evil.example", ["docs.ace-base.cc"]), false);
  assert.equal(isAllowedOrigin(undefined, ["docs.ace-base.cc"]), true);
  assert.ok(buildSystemPrompt("ctx", "/about").includes("/about"));
});

test("rate limiter blocks past its window budget", () => {
  const limiter = createRateLimiter({ limit: 2, windowMs: 1000 });
  assert.equal(limiter.check("ip", 0).allowed, true);
  assert.equal(limiter.check("ip", 1).allowed, true);
  const blocked = limiter.check("ip", 2);
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfter >= 1);
  assert.equal(limiter.check("ip", 2000).allowed, true);
});

test("the built index covers every documentation page", () => {
  const index = buildIndex({ docsDir });
  assert.ok(index.pages.length >= 13);
  const paths = index.pages.map((page) => page.path);
  for (const expected of ["/", "/about", "/projects", "/projects/typace", "/projects/ace-id-sdk-react", "/projects/aid-cli"]) {
    assert.ok(paths.includes(expected), `missing ${expected}`);
  }
  assert.ok(index.chunks.length > index.pages.length);
  for (const chunk of index.chunks) {
    assert.ok(chunk.text.length > 0);
    assert.ok(chunk.url.startsWith("https://docs.ace-base.cc/"));
    assert.equal(chunk.text.includes("---\ntitle:"), false);
    if (chunk.level > 1) assert.ok(chunk.anchor.startsWith("#"), `${chunk.id} has no anchor`);
  }
});

test("assistant styles use tokens instead of raw palette values", async () => {
  const { readFile } = await import("node:fs/promises");
  const css = await readFile(path.join(root, "theme", "styles", "assistant.css"), "utf8");
  assert.equal(css.includes("#"), false);
  assert.equal(css.includes("rgba("), false);
  const themeEntry = await readFile(path.join(root, "theme", "index.js"), "utf8");
  assert.ok(themeEntry.includes("assistant.css"));
  assert.ok(themeEntry.includes("extends: DefaultTheme"));
});

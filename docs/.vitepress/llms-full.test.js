import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { buildLlmsFull, pageTitle, stripFrontmatter } from "./llms-full.js";
import { SITE } from "./site-constants.js";

test("stripFrontmatter and pageTitle read Markdown metadata", () => {
  const src = '---\ntitle: "AIDC | Console"\n---\n\n# Heading\nBody';
  assert.equal(stripFrontmatter(src), "# Heading\nBody");
  assert.equal(pageTitle(src, "fallback"), "AIDC | Console");
  assert.equal(pageTitle("# Only H1\n", "fallback"), "Only H1");
});

test("buildLlmsFull concatenates pages with canonical URLs and skips 404", async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), "llms-"));
  await mkdir(path.join(dir, "projects"), { recursive: true });
  await writeFile(path.join(dir, "index.md"), "---\ntitle: Home\n---\n# Welcome\n");
  await writeFile(path.join(dir, "projects", "aidc.md"), "---\ntitle: AIDC\n---\n# AIDC\nConsole.");
  await writeFile(path.join(dir, "404.md"), "# Not found");
  await mkdir(path.join(dir, "admin"), { recursive: true });
  await writeFile(path.join(dir, "admin", "news.md"), "---\ntitle: News admin\n---\n# News admin\n");
  const text = await buildLlmsFull(dir, ["index.md", "projects/aidc.md", "404.md", "admin/news.md"]);
  assert.ok(text.startsWith("# The Ace Base Documentation (full text)"));
  assert.ok(text.includes(`Source: ${SITE}/projects/aidc`));
  assert.ok(text.includes(`Source: ${SITE}/`));
  assert.ok(text.includes("## AIDC"));
  assert.equal(text.includes("Not found"), false);
  assert.equal(text.includes("News admin"), false, "the private admin panel is not part of llms-full");
  assert.equal(text.includes("title: AIDC"), false);
});

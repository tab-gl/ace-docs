import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { loadDocs, normalizePageRef, parseFrontmatter, pageId } from "../src/docs.js";
import { buildIndex } from "../src/search.js";

test("parseFrontmatter reads quoted and bare values", () => {
  const { data, body } = parseFrontmatter('---\ntitle: "AIDC | Console"\ndescription: plain\n---\n\n# Hi\n');
  assert.equal(data.title, "AIDC | Console");
  assert.equal(data.description, "plain");
  assert.equal(body.trim(), "# Hi");
});

test("page ids and ref normalization", () => {
  assert.equal(pageId("index.md"), "");
  assert.equal(pageId("projects/aidc.md"), "projects/aidc");
  assert.equal(pageId("projects/index.md"), "projects");
  assert.equal(normalizePageRef("https://docs.ace-base.cc/projects/aidc/"), "projects/aidc");
  assert.equal(normalizePageRef("/projects/aidc.md"), "projects/aidc");
});

test("loadDocs skips .vitepress and public, and search finds titles", async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), "docs-"));
  await mkdir(path.join(root, ".vitepress"), { recursive: true });
  await mkdir(path.join(root, "projects"), { recursive: true });
  await writeFile(path.join(root, ".vitepress", "x.md"), "# hidden");
  await writeFile(path.join(root, "projects", "aidc.md"), '---\ntitle: "AIDC"\n---\n# AIDC\nConsole for OAuth clients.');
  const pages = await loadDocs(root);
  assert.deepEqual(pages.map((p) => p.id), ["projects/aidc"]);
  const hits = buildIndex(pages).search("oauth");
  assert.equal(hits[0].id, "projects/aidc");
});

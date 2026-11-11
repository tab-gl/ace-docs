import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const root = (path) => new URL(`../${path}`, import.meta.url);

test("Astro and Starlight are the active documentation framework", () => {
  const pkg = JSON.parse(read("../package.json"));
  const config = read("../astro.config.mjs");

  assert.equal(pkg.dependencies.astro, "7.4.10");
  assert.equal(pkg.dependencies["@astrojs/starlight"], "0.42.10");
  assert.match(config, /from "astro\/config"/);
  assert.match(config, /from "@astrojs\/starlight"/);
  assert.doesNotMatch(config, /vitepress/i);
});

test("existing Markdown remains the canonical content source", () => {
  const collection = read("../src/content.config.js");

  assert.match(collection, /base:\s*"\.\/docs"/);
  assert.match(collection, /docsSchema\(\)/);

  for (const path of [
    "docs/index.md",
    "docs/about.md",
    "docs/projects.md",
    "docs/projects/typace.md",
    "docs/projects/typace-api.md",
    "docs/projects/ace-id-sdk.md",
    "docs/projects/ace-id-sdk/javascript.md",
    "docs/projects/ace-id-sdk/react.md",
    "docs/projects/ace-id-sdk/server.md",
    "docs/projects/ace-id-sdk/android.md",
    "docs/projects/ace-id-sdk/errors.md",
    "docs/projects/ace-id-sdk/migration.md"
  ]) {
    assert.equal(existsSync(root(path)), true, `Missing content: ${path}`);
  }
});

test("landing page uses Starlight splash frontmatter", () => {
  const home = read("../docs/index.md");

  assert.match(home, /template:\s*splash/);
  assert.match(home, /hero:/);
  assert.doesNotMatch(home, /^layout:\s*home$/m);
});

test("Milk & Orange design retains the required typefaces", () => {
  const css = read("../src/styles/milk-orange.css");
  const config = read("../astro.config.mjs");

  assert.match(css, /#f5f1e8/i);
  assert.match(css, /#e66f20/i);
  assert.match(css, /Instrument Serif/);
  assert.match(css, /Satoshi/);
  assert.match(css, /prefers-reduced-motion/);
  assert.match(config, /Instrument\+Serif/);
  assert.match(config, /satoshi/);
});

test("project navigation preserves the existing documentation routes", () => {
  const config = read("../astro.config.mjs");

  for (const route of [
    "/projects/typace",
    "/projects/typace-api",
    "/projects/ace-id-sdk",
    "/projects/ace-id-sdk/javascript",
    "/projects/ace-id-sdk/react",
    "/projects/ace-id-sdk/server",
    "/projects/ace-id-sdk/android",
    "/projects/ace-id-sdk/errors",
    "/projects/ace-id-sdk/migration"
  ]) {
    assert.ok(config.includes(route), `Missing sidebar route: ${route}`);
  }

  assert.match(config, /trailingSlash:\s*"never"/);
});

test("static public assets are retained", () => {
  for (const path of [
    "docs/public/icon.png",
    "docs/public/llms.txt",
    "docs/public/robots.txt"
  ]) {
    assert.equal(existsSync(root(path)), true, `Missing public asset: ${path}`);
  }
});

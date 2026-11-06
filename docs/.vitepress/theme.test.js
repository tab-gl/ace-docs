import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const styles = path.join(root, "theme/styles");

// Every stylesheet in the tree, so the component and page subfolders are
// covered by the same guards as the flat layers.
function styleFiles(dir = styles) {
  return readdirSync(dir).flatMap((entry) => {
    const full = path.join(dir, entry);
    return statSync(full).isDirectory() ? styleFiles(full) : entry.endsWith(".css") ? [full] : [];
  });
}

const files = styleFiles();
const tokensFile = path.join(styles, "tokens.css");
const rel = (file) => path.relative(styles, file);
const layerFiles = files.filter((file) => file !== tokensFile);

test("palette literals and alpha colors stay in tokens.css", () => {
  for (const file of layerFiles) {
    const css = readFileSync(file, "utf8");
    assert.equal(css.includes("#"), false, `${rel(file)} contains a hex color`);
    assert.equal(css.includes("rgba("), false, `${rel(file)} contains rgba()`);
  }
});

test("radii, control heights and transition timings come from tokens", () => {
  for (const file of layerFiles) {
    const css = readFileSync(file, "utf8");
    assert.doesNotMatch(css, /border-radius:[^;]*\d+px/, `${rel(file)} hardcodes a border-radius`);
    assert.doesNotMatch(css, /min-height:[^;]*\d+px/, `${rel(file)} hardcodes a control height`);
    assert.doesNotMatch(css, /transition:[^;]*\d+m?s/, `${rel(file)} hardcodes a transition timing`);
  }
});

test("theme layers load in explicit cascade order", () => {
  const entry = readFileSync(path.join(root, "theme/index.js"), "utf8");
  const names = [
    "tokens",
    "base",
    "layout",
    "content",
    "pages/home",
    "components/buttons",
    "components/code-blocks",
    "components/custom-blocks",
    "components/search",
    "components/badges",
    "footer",
    "responsive",
    "a11y"
  ];
  const positions = names.map((name) => entry.indexOf(`./styles/${name}.css`));
  assert.ok(positions.every((position) => position >= 0), "index.js is missing a layer import");
  assert.deepEqual(positions, [...positions].sort((a, b) => a - b), "index.js imports layers out of order");
  assert.deepEqual(
    names.map((name) => path.join(styles, `${name}.css`)).sort(),
    [...files].sort(),
    "index.js and the styles tree disagree about which layer files exist"
  );
});

test("font stylesheets are loaded from document head", () => {
  for (const file of files) {
    assert.equal(readFileSync(file, "utf8").includes("@import url"), false, `${rel(file)} uses @import url`);
  }
  const config = readFileSync(path.join(root, "config.js"), "utf8");
  assert.ok(config.includes("rel: \"preconnect\""));
  assert.ok(config.includes("TYPOGRAPHY_FONT_URL"));
  assert.ok(config.includes("DISPLAY_FONT_URL"));
});

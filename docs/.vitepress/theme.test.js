import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root=path.dirname(fileURLToPath(import.meta.url)); const styles=path.join(root,"theme/styles"); const files=readdirSync(styles).filter((f)=>f.endsWith(".css"));
test("palette literals and alpha colors stay in tokens.css",()=>{for(const file of files.filter((f)=>f!=="tokens.css")){const css=readFileSync(path.join(styles,file),"utf8");assert.equal(css.includes("#"),false,`${file} contains a hex color`);assert.equal(css.includes("rgba("),false,`${file} contains rgba()`);}});
test("theme layers load in explicit cascade order",()=>{const entry=readFileSync(path.join(root,"theme/index.js"),"utf8");const names=["tokens","base","layout","content","components","footer","responsive","a11y"];const positions=names.map((n)=>entry.indexOf(`./styles/${n}.css`));assert.ok(positions.every((p)=>p>=0));assert.deepEqual(positions,[...positions].sort((a,b)=>a-b));});
test("font stylesheets are loaded from document head",()=>{for(const file of files)assert.equal(readFileSync(path.join(styles,file),"utf8").includes("@import url"),false);const config=readFileSync(path.join(root,"config.js"),"utf8");assert.ok(config.includes("rel: \"preconnect\""));assert.ok(config.includes("AceSans-Regular.woff2?v=2"));assert.ok(config.includes("DISPLAY_FONT_URL"));});
test("LaTeX math and raw markdown serving are enabled in config",()=>{const config=readFileSync(path.join(root,"config.js"),"utf8");assert.match(config,/math:\s*true/);assert.ok(config.includes("emitMarkdownFiles"));});
test("doc links are colored/tinted instead of underlined and default sidebar groups are hidden",()=>{const contentCss=readFileSync(path.join(styles,"content.css"),"utf8");assert.ok(contentCss.includes("text-decoration: none"));assert.ok(contentCss.includes("--ace-link-bg"));const layoutCss=readFileSync(path.join(styles,"layout.css"),"utf8");assert.ok(layoutCss.includes(".VPSidebar .nav > .group"));});
test("the Copy Markdown control is gone from the aside", () => {
  const index = readFileSync(path.join(root, "theme/index.js"), "utf8");
  assert.equal(index.includes("CopyMarkdownButton"), false, "the aside is the rail only");
});


test("docs home and AIDC use responsive Bento layouts", () => {
  const components = readFileSync(path.join(styles, "components.css"), "utf8");
  const responsive = readFileSync(path.join(styles, "responsive.css"), "utf8");
  const tokens = readFileSync(path.join(styles, "tokens.css"), "utf8");
  assert.ok(components.includes(".VPHome .VPFeatures .items"));
  assert.ok(components.includes(".aidc-bento__card--lead"));
  assert.ok(components.includes(".aidc-action:focus-visible"));
  assert.ok(responsive.includes("@media (max-width: 640px)"));
  assert.ok(responsive.includes("prefers-reduced-motion: reduce"));
  assert.ok(tokens.includes("--ace-bento-surface"));
});

test("page headers are collected, and a heading the page hides is left out of the table of contents", async () => {
  const config = readFileSync(path.join(root, "config.js"), "utf8");
  assert.match(config, /headers:\s*true/);

  const { headingsFromPage } = await import("./theme/lib/headings.js");
  const shown = { getClientRects: () => [{}] };
  const hidden = { getClientRects: () => [] };
  globalThis.document = {
    getElementById: (id) => (id === "hidden-question" ? hidden : shown)
  };
  try {
    const items = headingsFromPage([
      {
        level: 2,
        slug: "faq",
        title: "Frequently asked questions",
        children: [{ level: 3, slug: "hidden-question", title: "What is it?", children: [] }]
      }
    ]);
    assert.deepEqual(items, [
      { id: "faq", label: "Frequently asked questions", depth: 2 }
    ]);
  } finally {
    delete globalThis.document;
  }
});

test("the outline, the mobile list and the reading pill read the same headings", () => {
  for (const name of ["RareRailToc", "RareMobileToc", "RareScrollProgress"]) {
    const source = readFileSync(path.join(root, "theme/components", `${name}.vue`), "utf8");
    assert.ok(source.includes("useHeadings"), `${name} reads the shared heading list`);
  }
});

test("text selection and the scrollbar carry the shared custom treatment", () => {
  const base = readFileSync(path.join(styles, "base.css"), "utf8");
  const tokens = readFileSync(path.join(styles, "tokens.css"), "utf8");
  assert.match(base, /::selection\s*\{[^}]*var\(--ace-selection-bg\)/);
  assert.match(base, /::-moz-selection\s*\{[^}]*var\(--ace-selection-bg\)/);
  assert.match(base, /scrollbar-color:\s*var\(--ace-line\)/);
  assert.match(base, /scrollbar-width:\s*thin/);
  assert.match(base, /::-webkit-scrollbar-thumb\s*\{/);
  assert.match(tokens, /--ace-selection-bg:\s*var\(--ace-orange\)/);
  assert.match(tokens, /--ace-selection-fg:/);
});

import test from "node:test";
import assert from "node:assert/strict";
import { transformHead } from "./seo.js";
import { SITE } from "./site-constants.js";
import { readFile } from "node:fs/promises";

const findMeta = (head, property) => head.find(([tag, attrs]) => tag === "meta" && (attrs.property === property || attrs.name === property));

test("404 pages are noindex and do not emit a canonical URL", () => {
  const head = transformHead({ page: "404.md", title: "Not found", description: "Missing" });
  assert.equal(head.find(([tag, attrs]) => tag === "meta" && attrs.name === "robots")[1].content, "noindex,follow");
  assert.equal(head.some(([tag, attrs]) => tag === "link" && attrs.rel === "canonical"), false);
});

test("home page uses a website Open Graph type and canonical URL", () => {
  const head = transformHead({ page: "index.md", title: "Home", description: "Documentation" });
  assert.deepEqual(head.find(([tag]) => tag === "link" && true)[1], { rel: "canonical", href: `${SITE}/` });
  assert.deepEqual(
    head.find(([tag, attrs]) => tag === "link" && attrs.rel === "alternate")[1],
    { rel: "alternate", type: "text/markdown", href: `${SITE}/index.md` }
  );
  assert.equal(findMeta(head, "og:type")[1].content, "website");
});

test("project metadata is data-driven and JSON-LD is safe to embed", () => {
  const head = transformHead({ page: "projects/typace.md", title: "Typace </script><script>", description: "Fonts & docs" });
  const jsonLd = head.find(([tag, attrs]) => tag === "script" && attrs.type === "application/ld+json")[2];
  assert.ok(jsonLd.includes("\\u003c/script\\u003e"));
  const parsed = JSON.parse(jsonLd);
  assert.ok(parsed["@graph"].some((item) => item["@type"] === "SoftwareApplication" && item.name === "Typace"));
  assert.ok(parsed["@graph"].some((item) => item["@type"] === "BreadcrumbList"));
});

test("AIDC documentation emits canonical metadata and SoftwareApplication structured data", () => {
  const head = transformHead({
    page: "projects/aidc.md",
    title: "AIDC | Ace Identity Developer Console",
    description: "Manage Ace ID applications and OAuth/OIDC configuration."
  });
  assert.equal(head.find(([tag, attrs]) => tag === "link" && attrs.rel === "canonical")[1].href, `${SITE}/projects/aidc`);
  const jsonLd = head.find(([tag, attrs]) => tag === "script" && attrs.type === "application/ld+json")[2];
  const parsed = JSON.parse(jsonLd);
  assert.ok(parsed["@graph"].some((item) => item["@type"] === "SoftwareApplication" && item.name === "AIDC"));
  assert.ok(parsed["@graph"].some((item) => item["@type"] === "TechArticle"));
});

test("shared head defaults do not duplicate page-specific robots or Open Graph type tags", async () => {
  const config = await readFile(new URL("./config.js", import.meta.url), "utf8");
  assert.doesNotMatch(config, /name: "robots"/);
  assert.doesNotMatch(config, /property: "og:type"/);
});

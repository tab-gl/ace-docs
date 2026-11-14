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
  assert.equal(findMeta(head, "og:type")[1].content, "website");
});

test("every page advertises its Markdown alternate", () => {
  const page = transformHead({ page: "projects/typace.md", title: "Typace", description: "Fonts" });
  const alternate = page.find(([tag, attrs]) => tag === "link" && attrs.rel === "alternate");
  assert.deepEqual(alternate[1], {
    rel: "alternate",
    type: "text/markdown",
    href: `${SITE}/projects/typace.md`
  });

  const home = transformHead({ page: "index.md", title: "Home", description: "Documentation" });
  assert.equal(
    home.find(([tag, attrs]) => tag === "link" && attrs.rel === "alternate")[1].href,
    `${SITE}/index.md`
  );

  const missing = transformHead({ page: "404.md", title: "Not found", description: "Missing" });
  assert.equal(missing.some(([tag, attrs]) => tag === "link" && attrs.rel === "alternate"), false);
});

test("project metadata is data-driven and JSON-LD is safe to embed", () => {
  const head = transformHead({ page: "projects/typace.md", title: "Typace </script><script>", description: "Fonts & docs" });
  const jsonLd = head.find(([tag, attrs]) => tag === "script" && attrs.type === "application/ld+json")[2];
  assert.ok(jsonLd.includes("\\u003c/script\\u003e"));
  const parsed = JSON.parse(jsonLd);
  assert.ok(parsed["@graph"].some((item) => item["@type"] === "SoftwareApplication" && item.name === "Typace"));
  assert.ok(parsed["@graph"].some((item) => item["@type"] === "BreadcrumbList"));
});


test("shared head defaults do not duplicate page-specific robots or Open Graph type tags", async () => {
  const config = await readFile(new URL("./config.js", import.meta.url), "utf8");
  assert.doesNotMatch(config, /name: "robots"/);
  assert.doesNotMatch(config, /property: "og:type"/);
});

import test from "node:test";
import assert from "node:assert/strict";
import { transformHead } from "./seo.js";
import { SITE } from "./site-constants.js";

const findMeta = (head, property) => head.find(([tag, attrs]) => tag === "meta" && (attrs.property === property || attrs.name === property));

test("404 pages do not emit canonical or indexing metadata", () => {
  assert.deepEqual(transformHead({ page: "404.md", title: "Not found", description: "Missing" }), []);
});

test("home page uses a website Open Graph type and canonical URL", () => {
  const head = transformHead({ page: "index.md", title: "Home", description: "Documentation" });
  assert.deepEqual(head.find(([tag]) => tag === "link" && true)[1], { rel: "canonical", href: `${SITE}/` });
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

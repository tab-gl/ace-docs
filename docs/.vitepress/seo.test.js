import test from "node:test";
import assert from "node:assert/strict";
import { transformHead } from "./seo.js";
import { SITE, isPrivateRoute } from "./site-constants.js";
import { readFile } from "node:fs/promises";

const findMeta = (head, property) => head.find(([tag, attrs]) => tag === "meta" && (attrs.property === property || attrs.name === property));

test("404 pages are noindex and do not emit a canonical URL", () => {
  const head = transformHead({ page: "404.md", title: "Not found", description: "Missing" });
  assert.equal(head.find(([tag, attrs]) => tag === "meta" && attrs.name === "robots")[1].content, "noindex,follow");
  assert.equal(head.some(([tag, attrs]) => tag === "link" && attrs.rel === "canonical"), false);
});

test("private admin routes stay out of the sitemap", () => {
  assert.equal(isPrivateRoute("admin/news"), true);
  assert.equal(isPrivateRoute("admin"), true);
  assert.equal(isPrivateRoute("news"), false);
  assert.equal(isPrivateRoute("projects/admin-guide"), false);
});

test("the admin panel is noindex and does not emit a canonical URL", () => {
  const head = transformHead({ page: "admin/news.md", title: "News admin", description: "Private" });
  assert.deepEqual(head, [["meta", { name: "robots", content: "noindex,nofollow" }]]);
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
  const head = transformHead({ page: "projects/aidc.md", title: "AIDC </script><script>", description: "Console & docs" });
  const jsonLd = head.find(([tag, attrs]) => tag === "script" && attrs.type === "application/ld+json")[2];
  assert.ok(jsonLd.includes("\\u003c/script\\u003e"));
  const parsed = JSON.parse(jsonLd);
  assert.ok(parsed["@graph"].some((item) => item["@type"] === "SoftwareApplication" && item.name === "AIDC"));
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
  const app = parsed["@graph"].find((item) => item["@type"] === "SoftwareApplication" && item.name === "AIDC");
  assert.ok(app);
  assert.equal(app.applicationSubCategory, "OAuth 2.0 and OpenID Connect developer console");
  assert.equal(app.operatingSystem, "Web browser");
  assert.equal(app.audience.audienceType, "Application developers");
  assert.equal(app.featureList.length, 6);
  const page = parsed["@graph"].find((item) => item["@type"] === "WebPage");
  assert.equal(page.mainEntity["@id"], `${SITE}/projects/aidc#software`);
  assert.ok(parsed["@graph"].some((item) => item["@type"] === "TechArticle"));
  const faq = parsed["@graph"].find((item) => item["@type"] === "FAQPage");
  assert.ok(faq && faq.mainEntity.length >= 7);
});

test("shared head defaults do not duplicate page-specific robots or Open Graph type tags", async () => {
  const config = await readFile(new URL("./config.js", import.meta.url), "utf8");
  assert.doesNotMatch(config, /name: "robots"/);
  assert.doesNotMatch(config, /property: "og:type"/);
});

test("pages with a FAQ section emit FAQPage structured data with plain-text answers", async () => {
  const { extractFaq } = await import("./seo-data.js");
  const md = "# T\n\n## Intro\nText.\n\n## Frequently asked questions\n\n### What is X?\n\nX is [a link](https://x.test) with `code`.\n\n### Is Y separate?\n\nYes.\n\n## Next\nNot FAQ.\n";
  const pairs = extractFaq(md);
  assert.deepEqual(pairs, [
    { question: "What is X?", answer: "X is a link with code." },
    { question: "Is Y separate?", answer: "Yes." }
  ]);
  const head = transformHead({ page: "projects/aidc.md", title: "AIDC", description: "d" });
  const parsed = JSON.parse(head.find(([tag, attrs]) => tag === "script" && attrs.type === "application/ld+json")[2]);
  const faq = parsed["@graph"].find((item) => item["@type"] === "FAQPage");
  assert.ok(faq && faq.mainEntity.length >= 2);
  const plainHead = transformHead({ page: "projects/ace-id-sdk-errors.md", title: "Errors", description: "d" });
  const plain = JSON.parse(plainHead.find(([tag, attrs]) => tag === "script" && attrs.type === "application/ld+json")[2]);
  assert.equal(plain["@graph"].some((item) => item["@type"] === "FAQPage"), false);
});

test("sitemap URLs map to Markdown pages and structured data carries dates", async () => {
  const { pageForUrl, lastModified } = await import("./seo-data.js");
  assert.equal(pageForUrl("https://docs.ace-base.cc/projects/aidc"), "projects/aidc.md");
  assert.equal(pageForUrl("/about"), "about.md");
  assert.equal(pageForUrl("/"), "index.md");
  // VitePress hands transformItems the route without a leading slash; the home page is "".
  assert.equal(pageForUrl("about"), "about.md");
  assert.equal(pageForUrl(""), "index.md");

  const head = transformHead({ page: "projects/ace-id.md", title: "Ace ID", description: "d" });
  const parsed = JSON.parse(head.find(([tag, attrs]) => tag === "script" && attrs.type === "application/ld+json")[2]);
  const faq = parsed["@graph"].find((item) => item["@type"] === "FAQPage");
  assert.ok(faq && faq.mainEntity.length >= 5, "the Ace ID page has a FAQ section");

  const modified = lastModified("projects/ace-id.md");
  if (modified) {
    const article = parsed["@graph"].find((item) => item["@type"] === "TechArticle");
    assert.equal(article.dateModified, modified);
    const page = parsed["@graph"].find((item) => item["@type"] === "WebPage");
    assert.equal(page.dateModified, modified);
  }
});

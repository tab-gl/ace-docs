import { test } from "node:test";
import assert from "node:assert/strict";
import {
  parseSiteList,
  selectSites,
  parseDuckDuckGoHtml,
  searchSites,
  fetchPageText
} from "../../api/_lib/web-search.js";

const DDG_HTML = `
<div class="result results_links"><h2><a rel="nofollow" class="result__a" href="//duckduckgo.com/l/?uddg=https%3A%2F%2Fdocs.ace-base.cc%2Fprojects%2Ftypace&amp;rut=x">Typace &amp; fonts</a></h2>
<a class="result__snippet" href="#">Font <b>guide</b>.</a></div>
<div class="result"><a class="result__a" href="//duckduckgo.com/l/?uddg=https%3A%2F%2Fevil.example%2Fx">Evil</a></div>
<div class="result"><a class="result__a" href="http://insecure.ace-base.cc/">Plain http</a></div>`;

test("parseSiteList keeps valid hostnames only", () => {
  assert.deepEqual(parseSiteList("https://Docs.ace-base.cc/x, bad, typace.ace-base.cc,docs.ace-base.cc"), [
    "docs.ace-base.cc",
    "typace.ace-base.cc"
  ]);
  assert.deepEqual(parseSiteList(""), []);
});

test("selectSites intersects with the server allowlist", () => {
  assert.deepEqual(selectSites("typace.ace-base.cc,evil.com", ["ace-base.cc"]), ["ace-base.cc"]);
  assert.deepEqual(selectSites(undefined, ["ace-base.cc"]), []);
});

test("parseDuckDuckGoHtml unwraps redirects and drops non-https results", () => {
  const results = parseDuckDuckGoHtml(DDG_HTML);
  assert.equal(results.length, 2);
  assert.equal(results[0].url, "https://docs.ace-base.cc/projects/typace");
  assert.equal(results[0].title, "Typace & fonts");
  assert.equal(results[0].snippet, "Font guide .");
  assert.equal(results[1].url, "https://evil.example/x");
});

test("searchSites keeps only results whose host matches the requested site", async () => {
  const fetchImpl = async () => new Response(DDG_HTML, { status: 200 });
  const results = await searchSites("typace", ["docs.ace-base.cc"], { fetchImpl });
  assert.deepEqual(results.map((item) => item.url), ["https://docs.ace-base.cc/projects/typace"]);
});

test("searchSites returns nothing when DDG fails", async () => {
  const fetchImpl = async () => new Response("", { status: 503 });
  assert.deepEqual(await searchSites("typace", ["docs.ace-base.cc"], { fetchImpl }), []);
});

test("fetchPageText refuses hosts outside the allowlist and non-https URLs", async () => {
  const fetchImpl = async () => {
    throw new Error("must not fetch");
  };
  assert.equal(await fetchPageText("https://evil.example/", ["ace-base.cc"], { fetchImpl }), null);
  assert.equal(await fetchPageText("http://docs.ace-base.cc/", ["ace-base.cc"], { fetchImpl }), null);
});

test("fetchPageText extracts readable text and drops scripts", async () => {
  const fetchImpl = async () =>
    new Response("<html><head><title>Guide</title><script>alert(1)</script></head><body><h1>Install</h1><p>Run it.</p></body></html>", {
      headers: { "content-type": "text/html; charset=utf-8" }
    });
  const page = await fetchPageText("https://docs.ace-base.cc/a", ["docs.ace-base.cc"], { fetchImpl });
  assert.equal(page.title, "Guide");
  assert.match(page.text, /Install Run it\./);
  assert.doesNotMatch(page.text, /alert/);
});

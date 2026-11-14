#!/usr/bin/env node
/**
 * Post-deploy smoke test for the AI discovery layer.
 *
 * Checks the live origin (not the build output):
 *   - /llms.txt, /llms-full.txt, /sitemap.xml, /robots.txt respond 200 with the
 *     right content type and non-trivial bodies
 *   - every page listed in llms.txt responds 200 as HTML and advertises its
 *     Markdown alternate
 *   - every <route>.md responds 200 as text/markdown with a canonical header
 *   - the sitemap covers every page
 *
 * Usage: node scripts/verify-live.mjs [https://docs.ace-base.cc]
 * Exits non-zero if anything fails, so CI can gate on it.
 */
import { STATIC_ENDPOINTS, orderedRoutes } from "../docs/.vitepress/llms.js";

const SITE = (process.argv[2] || process.env.VITEPRESS_SITE || "https://docs.ace-base.cc")
  .replace(/\/+$/, "");
const ATTEMPTS = Number(process.env.VERIFY_ATTEMPTS || 3);
const RETRY_MS = Number(process.env.VERIFY_RETRY_MS || 4000);
const TIMEOUT_MS = Number(process.env.VERIFY_TIMEOUT_MS || 20000);

const failures = [];
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function fail(message) {
  failures.push(message);
}

const contentTypeOf = (response) => (response.headers.get("content-type") || "").toLowerCase();

/**
 * Fetch a path, retrying both transport errors and non-200 responses so a
 * deploy that is still propagating does not fail the check immediately.
 */
async function expectFile(path, { types, minBytes }) {
  const url = `${SITE}${path}`;
  let last = null;

  for (let attempt = 1; attempt <= ATTEMPTS; attempt += 1) {
    try {
      const response = await fetch(url, {
        redirect: "follow",
        signal: AbortSignal.timeout(TIMEOUT_MS),
        headers: { "user-agent": "ace-docs-verify-live/1.0 (+https://docs.ace-base.cc/llms.txt)" }
      });
      const body = await response.text();
      last = { response, body, type: contentTypeOf(response) };

      if (response.status !== 200) {
        if (attempt === ATTEMPTS) {
          fail(`${url}: expected 200, got ${response.status} after ${ATTEMPTS} attempts`);
          return last;
        }
        await sleep(RETRY_MS);
        continue;
      }

      if (!types.some((candidate) => last.type.startsWith(candidate))) {
        fail(`${url}: content-type is "${last.type || "missing"}", expected ${types.join(" or ")}`);
      }
      if (body.length < minBytes) fail(`${url}: body is only ${body.length} bytes`);
      return last;
    } catch (error) {
      if (attempt === ATTEMPTS) {
        fail(`${url}: request failed (${error.message})`);
        return last;
      }
      await sleep(RETRY_MS);
    }
  }
  return last;
}

async function main() {
  console.log(`Verifying ${SITE}\n`);

  // 1. Machine-readable endpoints.
  const llms = await expectFile("/llms.txt", { types: ["text/plain"], minBytes: 1000 });
  const full = await expectFile("/llms-full.txt", { types: ["text/plain"], minBytes: 20000 });
  const sitemap = await expectFile("/sitemap.xml", { types: ["application/xml", "text/xml"], minBytes: 500 });
  const robots = await expectFile("/robots.txt", { types: ["text/plain"], minBytes: 100 });

  if (robots) {
    if (!robots.body.includes(`Sitemap: ${SITE}/sitemap.xml`)) {
      fail("/robots.txt does not declare the sitemap");
    }
  }

  // 2. Sitemap coverage.
  const routes = orderedRoutes();
  const locs = sitemap ? [...sitemap.body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]) : [];
  for (const route of routes) {
    const loc = route === "/" ? `${SITE}/` : `${SITE}${route}`;
    if (!locs.includes(loc)) fail(`/sitemap.xml is missing ${loc}`);
  }

  // 3. Every page: HTML plus its Markdown twin.
  for (const route of routes) {
    const canonical = route === "/" ? `${SITE}/` : `${SITE}${route}`;
    const markdownPath = route === "/" ? "/index.md" : `${route}.md`;

    const page = await expectFile(route, { types: ["text/html"], minBytes: 500 });
    if (page) {
      if (!page.body.includes(`rel="alternate"`)) {
        fail(`${canonical}: page does not advertise a Markdown alternate`);
      }
      if (!page.body.includes(`href="${SITE}${markdownPath}"`)) {
        fail(`${canonical}: Markdown alternate does not point at ${markdownPath}`);
      }
      if (!page.body.includes(`rel="canonical"`)) fail(`${canonical}: page has no canonical link`);
    }

    const markdown = await expectFile(markdownPath, { types: ["text/markdown"], minBytes: 200 });
    if (markdown && !markdown.body.startsWith("<!--\ncanonical: ")) {
      fail(`${SITE}${markdownPath}: Markdown is missing its canonical header`);
    }
  }

  // 4. Every internal link in llms.txt must resolve.
  if (llms) {
    const internal = new Set();
    for (const match of llms.body.matchAll(/\]\((https?:\/\/[^)\s]+)\)/g)) {
      const url = match[1];
      if (url.startsWith(SITE) && !internal.has(url)) internal.add(url);
    }
    const results = await Promise.all(
      [...internal].map(async (url) => {
        try {
          const response = await fetch(url, {
            redirect: "follow",
            signal: AbortSignal.timeout(TIMEOUT_MS),
            headers: { "user-agent": "ace-docs-verify-live/1.0" }
          });
          return { url, status: response.status };
        } catch (error) {
          return { url, status: 0, error: error.message };
        }
      })
    );
    for (const result of results) {
      if (result.status !== 200) {
        fail(`llms.txt links to ${result.url}, which responded ${result.status || result.error}`);
      }
    }
  }

  if (full && !full.body.includes("# The Ace Base Documentation")) {
    fail("/llms-full.txt does not look like the combined documentation");
  }

  if (failures.length) {
    console.error(`\n✗ ${failures.length} problem(s) on ${SITE}:\n`);
    for (const failure of failures) console.error(`  - ${failure}`);
    process.exit(1);
  }

  console.log(`✓ llms.txt, llms-full.txt, sitemap.xml and robots.txt are live`);
  console.log(`✓ ${routes.length} pages serve HTML with a Markdown alternate`);
  console.log(`✓ ${routes.length} Markdown endpoints serve text/markdown`);
  console.log(`✓ every internal link in llms.txt resolves`);
}

await main();

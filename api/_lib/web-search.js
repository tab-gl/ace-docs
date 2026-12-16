/**
 * Web search for Ask TAB, with no API key.
 *
 * Search goes to DuckDuckGo's public HTML endpoint (html.duckduckgo.com). DDG
 * has no official keyless search API, so this parses that page. It can break
 * if DDG changes its markup; the caller degrades to docs-only answers when it
 * does. Results are limited to sites on an allowlist, so the assistant only
 * reads sources the site owner chose.
 */

const DDG_ENDPOINT = "https://html.duckduckgo.com/html/";
const USER_AGENT = "Mozilla/5.0 (compatible; AskTAB/1.0; +https://docs.ace-base.cc/)";
const HOST_PATTERN = /^(?=.{1,253}$)([a-z0-9-]+\.)+[a-z]{2,63}$/;
const MAX_SITES_PER_QUERY = 3;

/** Parses a comma-separated list of hostnames. Invalid entries are dropped. */
export function parseSiteList(value) {
  const raw = Array.isArray(value) ? value : String(value || "").split(",");
  const hosts = raw
    .map((item) => String(item).trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, ""))
    .filter((host) => HOST_PATTERN.test(host));
  return [...new Set(hosts)];
}

function hostMatches(host, site) {
  return host === site || host.endsWith(`.${site}`);
}

/** Keeps only the requested sites that are also on the server allowlist. */
export function selectSites(requested, allowed) {
  const wanted = parseSiteList(requested);
  return wanted.filter((site) => allowed.some((allowedSite) => hostMatches(site, allowedSite)))
    .map((site) => allowed.find((allowedSite) => hostMatches(site, allowedSite)) || site)
    .filter((site, index, all) => all.indexOf(site) === index)
    .slice(0, MAX_SITES_PER_QUERY);
}

function decodeEntities(text) {
  return text
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/\s+/g, " ")
    .trim();
}

function stripTags(html) {
  return decodeEntities(html.replace(/<[^>]+>/g, " "));
}

/** DDG wraps result links in a redirect; unwrap it to the real destination. */
function resolveResultUrl(href) {
  try {
    const url = new URL(href, "https://duckduckgo.com");
    if (url.hostname.endsWith("duckduckgo.com") && url.pathname.startsWith("/l/")) {
      const target = url.searchParams.get("uddg");
      return target ? new URL(target) : null;
    }
    return url;
  } catch {
    return null;
  }
}

/** Extracts { url, title, snippet } from a DuckDuckGo HTML results page. */
export function parseDuckDuckGoHtml(html) {
  const results = [];
  const blocks = String(html || "").split(/class="[^"]*\bresult\b[^"]*"/).slice(1);
  for (const block of blocks) {
    const link = block.match(/<a[^>]*class="[^"]*result__a[^"]*"[^>]*>([\s\S]*?)<\/a>/);
    if (!link) continue;
    const hrefMatch = link[0].match(/href="([^"]+)"/);
    if (!hrefMatch) continue;
    const url = resolveResultUrl(decodeEntities(hrefMatch[1]));
    if (!url || url.protocol !== "https:") continue;
    const snippet = block.match(/class="[^"]*result__snippet[^"]*"[^>]*>([\s\S]*?)<\/a>/);
    results.push({
      url: url.href,
      title: stripTags(link[1]).slice(0, 200),
      snippet: snippet ? stripTags(snippet[1]).slice(0, 300) : ""
    });
  }
  return results;
}

async function fetchWithTimeout(url, init, timeoutMs, fetchImpl) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetchImpl(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Runs one DDG query per allowed site (`query site:host`), keeps results whose
 * host really is that site, and de-duplicates by URL.
 */
export async function searchSites(query, sites, { limit = 4, timeoutMs = 6000, fetchImpl = fetch } = {}) {
  const trimmed = String(query || "").replace(/\s+/g, " ").trim().slice(0, 200);
  if (!trimmed || !sites.length) return [];

  const batches = await Promise.all(
    sites.map(async (site) => {
      try {
        const body = new URLSearchParams({ q: `${trimmed} site:${site}` });
        const response = await fetchWithTimeout(
          DDG_ENDPOINT,
          {
            method: "POST",
            headers: { "user-agent": USER_AGENT, "content-type": "application/x-www-form-urlencoded", accept: "text/html" },
            body
          },
          timeoutMs,
          fetchImpl
        );
        if (!response.ok) return [];
        return parseDuckDuckGoHtml(await response.text()).filter((item) => {
          try {
            return hostMatches(new URL(item.url).hostname, site);
          } catch {
            return false;
          }
        });
      } catch {
        return [];
      }
    })
  );

  const seen = new Set();
  const merged = [];
  for (const item of batches.flat()) {
    if (seen.has(item.url)) continue;
    seen.add(item.url);
    merged.push(item);
    if (merged.length >= limit) break;
  }
  return merged;
}

/**
 * Downloads one allowlisted page and returns readable text. Only https pages
 * on an allowed host are read, redirects must stay on an allowed host, and the
 * body is capped so a large page cannot exhaust the function.
 */
export async function fetchPageText(url, sites, { timeoutMs = 6000, maxBytes = 400000, maxChars = 4000, fetchImpl = fetch } = {}) {
  let target;
  try {
    target = new URL(url);
  } catch {
    return null;
  }
  if (target.protocol !== "https:" || !sites.some((site) => hostMatches(target.hostname, site))) return null;

  const response = await fetchWithTimeout(
    target.href,
    { headers: { "user-agent": USER_AGENT, accept: "text/html,text/plain" }, redirect: "follow" },
    timeoutMs,
    fetchImpl
  );
  if (!response.ok || !response.body) return null;
  const finalUrl = new URL(response.url || target.href);
  if (finalUrl.protocol !== "https:" || !sites.some((site) => hostMatches(finalUrl.hostname, site))) return null;
  const type = response.headers.get("content-type") || "";
  if (!/text\/(html|plain)/.test(type)) return null;

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let size = 0;
  let html = "";
  while (size < maxBytes) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    html += decoder.decode(value, { stream: true });
  }
  await reader.cancel().catch(() => {});

  const title = (html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || finalUrl.hostname;
  const body = html
    .replace(/<(script|style|noscript|svg|head)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ");
  const text = stripTags(body).slice(0, maxChars);
  if (!text) return null;
  return { url: finalUrl.href, title: stripTags(title).slice(0, 200), text };
}

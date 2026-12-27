# Performance and SEO record — docs.ace-base.cc

Audited on **27 December 2026** against two checklists:

- *Before you launch your app or website — 100-point performance checklist* (prepared 2 December 2026)
- *SEO and Google AI visibility: a practical guide* (VikasBuilds, reviewed 29 November 2026)

Scope: the ace-docs site in this repository only. A check is marked **done** when the
site already meets it, **fixed** when this pass changed something, **open** when it
needs work this repository cannot finish, and **N/A** when it does not apply to a
static documentation site with two serverless functions.

## What changed in this pass

| Checklist | Change |
| --- | --- |
| 21, 30, 47 | Ask TAB no longer downloads `ask-tab-index.json` (241 kB, 53 kB gzip) or calls `GET /api/ask-tab` on every page view. Both load the first time the panel opens, and the index is kept for the rest of the session. |
| 4, 9 | The sidebar `MutationObserver` (which fires on every DOM mutation, including each streamed token) now waits for the next animation frame instead of measuring on every callback. |
| 27 | A model request had no deadline: one attempt now aborts if the provider has not answered within `ASK_TAB_TIMEOUT_MS` (default 20 s, under the function's 30 s limit). The server-side index fetch got a 5 s timeout. |
| 28 | A transient provider failure (408/425/429/5xx, network error, timeout) is retried once with exponential backoff and full jitter. A reader who closed the tab is never retried. |
| 46, 49, 51 | Hashed build assets under `/assets/` now send `Cache-Control: public, max-age=31536000, immutable`; `icon.png` and `ask-tab.png` send `max-age=86400` (see `vercel.json`). |
| 18 | The Figtree stylesheet requested weights 300–900; the theme and the islands only use 400, 500, 600 and 700, so the other three are no longer requested. |
| SEO 1 | A test now fails the build if an internal `/…` link points at no page. |
| 99 | Three new tests cover the deferred fetch, the retry, the timeout, and the internal-link check. |

## Measurements

Taken from the committed build in `docs/.vitepress/dist` (unchanged by this pass).

| Asset | Raw | Gzip |
| --- | --- | --- |
| `assets/style.*.css` (includes 344 kB Astryx CSS) | 527 kB | 88 kB |
| `assets/chunks/theme.*.js` | 447 kB | 140 kB |
| `assets/chunks/framework.*.js` | 114 kB | 45 kB |
| `assets/chunks/markdown.*.js` (loaded on first answer only) | 107 kB | 47 kB |
| `ask-tab-index.json` (was on every page; now on first open) | 241 kB | 53 kB |
| `projects/ace-id.html` (server-rendered page) | 61 kB | — |

## Performance checklist

### UI & frontend (1–12)

| # | Check | Status |
| --- | --- | --- |
| 1 | Loading skeletons | done — Ask TAB shows a busy state (`aria-busy`) while an answer streams |
| 2 | Progressive content loading | done — pages are static HTML; answers stream over SSE |
| 3 | Optimistic UI | N/A — nothing is written |
| 4 | Avoid unnecessary re-renders | fixed — streaming renders throttled (80 ms); sidebar observer rAF-throttled |
| 5 | Virtualize large lists | N/A |
| 6 | Prevent layout shifts | done — images carry width/height; fonts use `display=swap` |
| 7 | Code splitting | done — markdown-it and the React islands are dynamic imports |
| 8 | Remove unused code and dependencies | done — each package in `package.json` is imported by the theme, the functions or the MCP server, or is a peer of Astryx (`@stylexjs/stylex`) |
| 9 | Move heavy work off the UI thread | done — scroll, resize and mutation work is rAF-throttled |
| 10 | Optimize animations | done — reduced-motion honoured in CSS and in the motion/orb components |
| 11 | Defer non-critical third-party scripts | done — no third-party scripts; fonts are the only external resource |
| 12 | Smart prefetching | done — VitePress prefetches links |

### Images, videos & fonts (13–20)

| # | Check | Status |
| --- | --- | --- |
| 13 | WebP or AVIF | N/A — two small PNGs: `icon.png` is the favicon/OG image, `ask-tab.png` a 36 kB logo |
| 14 | Responsive image sizes | N/A — no content images |
| 15 | Lazy-load offscreen images | done — source favicons use `loading="lazy"` |
| 16 | Prioritize critical visible images | N/A — no hero image |
| 17 | Compress videos | N/A |
| 18 | Optimize fonts, weights and subsets | fixed — Figtree trimmed to the four weights in use; Instrument Serif stays |
| 19 | SVG for icons | done — Solar icons render as inline SVG |
| 20 | Avoid autoplay media | N/A |

### API & network (21–35)

| # | Check | Status |
| --- | --- | --- |
| 21 | Prevent duplicate API calls | fixed — index and web-source calls are memoised and made on first open |
| 22 | Debounce search | done — the local search box debounces its own input |
| 23 | Cancel outdated requests | done — Stop aborts the fetch and the server aborts the model call on disconnect |
| 24 | API pagination | N/A |
| 25 | Run independent requests in parallel | done — web hits are fetched with `Promise.all` |
| 26 | Eliminate API waterfalls | done |
| 27 | API timeouts | fixed — model request deadline (20 s default), 5 s for the index fetch, 6 s for web search |
| 28 | Limited retries with backoff and jitter | fixed — one retry, exponential backoff with full jitter |
| 29 | Batch compatible requests | N/A |
| 30 | Minimize API response payloads | fixed — the 241 kB index is no longer sent on page load; retrieval returns only matched chunks |
| 31 | Reduce unnecessary polling | done — no polling |
| 32 | WebSockets or SSE | done — SSE for answers |
| 33 | Brotli or Gzip | done — Vercel compresses text responses |
| 34 | API rate limiting | done — `api/_lib/rate-limit.js`, 20 requests per 10 minutes per client by default |
| 35 | Idempotent critical operations | N/A — read-only endpoints |

### Database (36–45)

N/A — no database. The index is a static JSON file loaded once per function instance.

### Caching & content delivery (46–53)

| # | Check | Status |
| --- | --- | --- |
| 46 | Browser caching for static files | fixed — immutable for `/assets/`, one day for the two images |
| 47 | Client-side data caching | fixed — the index promise and the web-source list are kept for the session |
| 48 | Server-side caching | done — the index is loaded and indexed once per instance |
| 49 | Cache expiry and invalidation | done — hashed asset names change with every build |
| 50 | CDN for static assets | done — Vercel edge |
| 51 | Versioned or hashed static files | done — VitePress hashes `/assets/*` |
| 52 | Cache stampedes | N/A |
| 53 | User-specific cache isolation | done — nothing user-specific is cached |

### Backend, hosting & scalability (54–62)

| # | Check | Status |
| --- | --- | --- |
| 54 | Move slow background tasks to job queues | N/A |
| 55 | Keep servers close to databases | N/A |
| 56 | Choose appropriate server regions | open — functions use the Vercel default region; pick one from real traffic before changing it |
| 57 | Optimize serverless cold starts | done — the index and corpus are loaded once per instance |
| 58 | Choose SSR, SSG or CSR | done — SSG |
| 59 | Load balancing | done — Vercel |
| 60 | Autoscaling with resource limits | done — Vercel |
| 61 | CPU- and memory-intensive operations | N/A |
| 62 | Limit excessive logging in production | done — only errors are logged |

### Mobile apps (63–74)

N/A — the site is not a native app.

### AI-powered applications (75–84)

| # | Check | Status |
| --- | --- | --- |
| 75 | Stream AI responses | done — SSE, with a keep-alive comment every 10 s |
| 76 | Choose the right model | done — chosen per deployment by `OPENAI_*` variables |
| 77 | Remove unnecessary prompt tokens | done — bounded history, 8 chunks × 3 per page at most, question capped at 1000 characters |
| 78 | Limit unnecessary output tokens | done — `ASK_TAB_MAX_TOKENS`, default 2048 |
| 79 | Prompt caching | N/A — depends on the configured provider |
| 80 | Cache reusable AI results | N/A — answers depend on the question and page |
| 81 | Avoid unnecessary AI and agent calls | done — docs-only mode runs without a model; web search only when sites are configured |
| 82 | Parallelize independent AI tasks | N/A — one model call per question |
| 83 | Traditional code for deterministic tasks | done — docs-only mode quotes the index with no model |
| 84 | Let users cancel AI generation | done — Stop button aborts the stream and the upstream call |

### Testing & monitoring (85–100)

| # | Check | Status |
| --- | --- | --- |
| 85 | Measure before optimizing | done — asset sizes recorded above |
| 86 | Performance budgets | open — no automated budget yet; the index size is the first candidate |
| 87 | Audit Core Web Vitals | open — run PageSpeed Insights on the deployed site |
| 88 | Measure API p50/p95/p99 latency | open |
| 89 | Test on low-end mobile devices | open |
| 90 | Test on slow and unstable networks | open |
| 91 | Analyze JS bundle and app size | done — measured above |
| 92 | Test with realistic large datasets | N/A |
| 93 | Load, stress and spike tests | open |
| 94 | Soak testing | N/A |
| 95 | Measure real users with RUM | open — no analytics on the site |
| 96 | Trace requests across services | N/A — one function, no downstream services |
| 97 | Monitor CPU, RAM, database and error rates | done — Vercel function metrics |
| 98 | Test production or release builds | open |
| 99 | Performance regression testing | fixed — tests cover the deferred fetch, the retry, the timeout and internal links |
| 100 | Before-and-after performance report | done — this file |

## SEO and Google AI visibility

| Step | Status |
| --- | --- |
| Correct domain verified in Search Console | open — external; the docs domain is separate from the service domains |
| Sitemap of public pages | done — `/sitemap.xml`, 25 pages |
| Canonical URL on every page | done — `docs/.vitepress/seo.js` |
| `noindex` only where wanted | done — 404 page only |
| robots.txt and redirects | done — `docs/public/robots.txt`, redirects in `vercel.json` |
| Internal links from related pages | fixed — now tested (`links.test.js`); 106 internal links all resolve |
| Titles and descriptions | done — every page has a unique title and description |
| Structured data matches visible content | done — Organization, WebSite, WebPage, SoftwareApplication, TechArticle, FAQPage, BreadcrumbList |
| Main content without JavaScript | done — static HTML; Markdown alternates at `<page>.md` |
| Mobile use | done — responsive layout and tap targets |
| Optional `llms.txt` and Markdown endpoints | done — kept because they serve the docs' AI workflow, not for Search ranking |
| Google AI visibility reporting | open — external; the Search Generative AI report lives in Search Console |

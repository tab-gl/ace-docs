---
title: "Typace API Reference"
description: "Reference for the Typace API: font catalog, search, individual font metadata, CSS generation, commit metadata, health, pages, sitemap and image endpoints."
---

# Typace API Reference

Typace provides a public API for discovering published font assets, searching the catalog, retrieving a single font record, generating CSS, inspecting the deployed source revision, and checking service health.

**Base URL:** `https://typace.ace-base.cc`

The catalog is derived from the font assets published by the deployment. Use the live response as the source of truth; do not hardcode an inventory or assume every family has every format.

## Endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/fonts` | List the current catalog |
| `GET` | `/api/search?q={query}` | Search the catalog |
| `GET` | `/api/fonts/{slug}` | Retrieve one font record |
| `GET` | `/api/css/{slug}` | Generate a CSS `@font-face` rule |
| `GET` | `/api/commit` | Read current source revision metadata |
| `GET` | `/api/health` | Service and catalog health |
| `GET` | `/api/pages?page={slug}` | Server-rendered page HTML |
| `GET` | `/api/sitemap` | XML sitemap of pages and fonts |
| `GET` | `/api/image` | Same-origin proxy for specimen images |
| `GET` | `/api/openapi.json` | Read the OpenAPI contract |
| `POST` | `/mcp` | Model Context Protocol endpoint (JSON-RPC 2.0) |

All documented endpoints other than the MCP endpoint respond to `GET`, `HEAD`, and `OPTIONS` for cross-origin preflight. `HEAD` returns the same headers with no body. Unsupported methods return `405 Method Not Allowed` with an `Allow` header and a machine-readable error where the response is JSON. API endpoints are limited to **60 requests per minute per client IP** by default; set the `TYPACE_RATE_LIMIT` environment variable to change it. Excess requests receive `429 Too Many Requests`, `Retry-After`, `RateLimit-Limit`, `RateLimit-Remaining`, and `RateLimit-Reset` headers, plus a JSON error with code `RATE_LIMIT_EXCEEDED`. CORS preflight requests are not counted. The limiter is in-memory per serverless runtime, so this is best-effort across multiple Vercel instances rather than a globally coordinated quota; `/api/health` reports whether a shared limiter is configured.

## List fonts

```http
GET https://typace.ace-base.cc/api/fonts
```

Returns a JSON array of published font records. The response is filterable and pageable, and carries a weak `ETag`.

| Query parameter | Meaning |
| --- | --- |
| `format` | Filter by file format: `ttf`, `otf`, or `woff2` |
| `limit` | Maximum records to return (1-500) |
| `offset` | Number of records to skip |
| `fields` | Comma-separated subset of record fields. Unknown names return `400` with `INVALID_FIELDS` |
| `slugs` | Comma-separated batch lookup (max 25), returned in request order with `null` for misses. Takes precedence over `format`, `limit`, and `offset` |
| `weight` | `light`, `regular`, `medium`, `bold`, or `black`. Other values return `400` |
| `width` | `condensed`, `normal`, or `expanded`. Other values return `400` |
| `italic`, `monospace`, `caps` | `true` or `false`. Other values return `400` |

Every response includes an `X-Total-Count` header with the number of fonts matching the filters, so `limit`/`offset` can drive pagination without a second request. When `If-None-Match` matches the current `ETag`, the endpoint returns `304 Not Modified` with no body, so repeat clients revalidate the catalog for the cost of a header exchange.

```js
// WOFF2 files only, second page of 50
const response = await fetch(
  "https://typace.ace-base.cc/api/fonts?format=woff2&limit=50&offset=50"
);
const total = Number(response.headers.get("X-Total-Count"));
```

### Font record

| Field | Type | Meaning |
| --- | --- | --- |
| `name` | string | Display name derived from the asset filename |
| `file` | string | Repository-relative asset path |
| `type` | string | File extension: `ttf`, `otf`, or `woff2` |
| `format` | string | CSS format label: `truetype`, `opentype`, or `woff2` |
| `style` | object or null | Measurable attributes read from the font binary; `null` when the container could not be parsed (WOFF2) |
| `url` | string | Relative URL for the published asset |
| `sizeBytes` | number or null | Published asset size in bytes |
| `createdAt` | string or null | Source creation timestamp from the generated Git-history manifest, when available |
| `updatedAt` | string or null | Source update timestamp from the generated Git-history manifest, when available |
| `isNew` | boolean | True for assets added in a recent catalog batch |

The `style` object has `weight` and `width` (numeric classes), `weightClass` (`light`, `regular`, `medium`, `bold`, `black`), `widthClass` (`condensed`, `normal`, `expanded`), `italic`, `bold`, `monospace`, `allCaps`, and `glyphs` (glyph count). Records do not carry a `category`: Typace publishes no category, designer, or foundry metadata and does not guess one from the filename.

`createdAt` and `updatedAt` are populated from the generated Git-history manifest when source timestamps are available. They may be `null` for assets without reliable history. Use these timestamps for newest-first sorting, and handle null values explicitly. `sizeBytes` reports the published file size and may be `null` when it cannot be read. `isNew` marks assets from a recent catalog batch and should not be read as a popularity or quality signal.

### Example

```js
const response = await fetch("https://typace.ace-base.cc/api/fonts");

if (!response.ok) {
  throw new Error(`Typace returned HTTP ${response.status}`);
}

const fonts = await response.json();
console.log(fonts);
```

## Search fonts

```http
GET https://typace.ace-base.cc/api/search?q=Spectral
```

The `q` parameter is optional and limited to 200 characters. Search normalizes terms and matches each term against token prefixes from the font name, file path, type, and format. For example, `Ace` matches `Ace Script` without matching `Space Grotesk` merely because `space` contains those letters. When `q` is omitted or empty, the endpoint returns the current catalog.

```js
const query = new URLSearchParams({ q: "Spectral" });
const response = await fetch(
  `https://typace.ace-base.cc/api/search?${query}`
);

if (!response.ok) {
  throw new Error(`Typace search failed: ${response.status}`);
}

const matches = await response.json();
```

## Get one font

```http
GET https://typace.ace-base.cc/api/fonts/{slug}
```

The slug can be a normalized font name or filename. Encode spaces and other reserved characters when constructing the URL. Malformed percent-encoding is rejected as a not-found result rather than causing an unhandled error.

Example:

```js
const slug = encodeURIComponent("Spectral");
const response = await fetch(
  `https://typace.ace-base.cc/api/fonts/${slug}`
);

if (response.status === 404) {
  throw new Error("Font not found in the current catalog");
}
if (!response.ok) {
  throw new Error(`Typace returned HTTP ${response.status}`);
}

const font = await response.json();
```

## Generate CSS

```http
GET https://typace.ace-base.cc/api/css/{slug}
```

Returns a CSS `@font-face` declaration with the resolved asset URL and its actual format. The `src` URL is absolute, so the rule can be pasted into any stylesheet. The generated declaration uses `font-display: swap`; applications should still define appropriate weight, style, and fallback families based on the actual font file. The response also sends `Link: <asset>; rel=preload; as=font; crossorigin` — an early hint that lets the browser begin fetching the font before it parses the CSS. It is cacheable for an hour at the edge (`s-maxage=3600`) with `stale-while-revalidate` and `stale-if-error`, so a temporary origin error keeps serving the last good rule.

```js
const response = await fetch(
  "https://typace.ace-base.cc/api/css/Spectral"
);

if (!response.ok) {
  throw new Error(`Could not generate font CSS: ${response.status}`);
}

const css = await response.text();
```

Do not assume that an example family or filename exists. Resolve it through the live catalog first.

## Current commit metadata

```http
GET https://typace.ace-base.cc/api/commit
```

Returns metadata for the current Vercel deployment commit when deployment Git metadata is available. If deployment metadata is absent, the API attempts to resolve the latest commit on the repository's `main` branch.

Example response:

```json
{
  "sha": "0123456789abcdef0123456789abcdef01234567",
  "shortSha": "0123456",
  "message": "Improve font catalog metadata",
  "date": "2026-10-09T12:00:00Z",
  "source": "deployment"
}
```

The SHA and message identify the revision. `date` is an ISO 8601 timestamp or `null` if a reliable timestamp cannot be resolved. `source` is `deployment` or `github`. The response intentionally omits repository URLs. A client can calculate relative time from `date`, while keeping the absolute timestamp available as a tooltip or accessible label.

When the Vercel deployment does not supply a valid `VERCEL_GIT_COMMIT_AUTHOR_DATE`, the deployment looks up commit dates from GitHub and can use an optional server-side `GITHUB_TOKEN` or `GITHUB_PAT` with read-only repository access. Never expose that token to browser code. If timestamp lookup is unavailable, `date` correctly remains `null` and the About UI must not invent relative timing. The endpoint caches successful results briefly and does not return credentials.

## Health

`GET https://typace.ace-base.cc/api/health` reports whether the deployment and its
catalog are healthy, and how the rate limiter is wired:

```json
{
  "status": "ok",
  "service": "typace-api",
  "apiVersion": "…",
  "checkedAt": "2026-12-21T09:00:00.000Z",
  "catalog": { "status": "ok", "count": 0, "ageSeconds": 12, "stale": false, "issue": null },
  "rateLimit": { "mode": "shared", "note": "One global quota across instances." },
  "image": { "providers": ["…"] },
  "links": { "catalog": "/api/fonts", "search": "/api/search", "openapi": "/api/openapi.json" }
}
```

`status` is `degraded` when the catalog cannot be read, and `catalog.issue` then says
why. `rateLimit.mode` is `shared` only when Redis credentials are configured; the
per-request `RateLimit-*` headers alone cannot tell you which limiter is active.
The response is cached for 10 seconds.

## Pages, sitemap, and images

- `GET /api/pages?page={slug}` returns the server-rendered HTML for a page (`faq`,
  `formats`, and the other static routes). An unknown slug returns the 404 page
  rather than an error, and the slug is matched against a fixed route table.
- `GET /api/sitemap` returns the XML sitemap: the static pages plus one entry per
  catalog font. It still lists the static pages when the catalog is unavailable.
- `GET /api/image` proxies a specimen image from the same origin, which is what
  lets the client-side palette extractor read canvas pixels. Responses are cached
  for a day in the browser and much longer at the edge, with a per-provider timeout
  and an overall budget so one dead source cannot stall the request.

## MCP endpoint

`POST https://typace.ace-base.cc/mcp` accepts JSON-RPC 2.0 requests for the Model Context Protocol. It is stateless: no session ID is issued, and batches are capped at 25 messages.

- Supported protocol versions: `2025-06-18` (latest) and `2025-03-26`. An unsupported `MCP-Protocol-Version` header returns an error that lists the supported versions.
- Tools: `search_fonts`, `list_fonts`, `get_font`, `get_font_css`, `list_formats`, `catalog_health`.
- Resources: `typace://catalog`, `typace://formats`, `typace://fonts/{slug}` and `typace://font/{slug}.css`.
- Prompt: `pick-a-font`, which takes a design brief.
- Rate limit: 120 requests per minute per IP by default (`TYPACE_MCP_RATE_LIMIT`).

Any other method returns `405 Method Not Allowed` with an `Allow` header and a JSON body that names the tools. For the full agent-facing description, see `https://typace.ace-base.cc/llms-full.txt`.

## OpenAPI

Clients should respect `Retry-After` and avoid retrying before the specified delay expires.

The machine-readable contract is available at:

```text
https://typace.ace-base.cc/api/openapi.json
```

Use this document for client generation and schema-aware integrations. If this human reference and the live OpenAPI contract ever differ, check the currently deployed version before relying on either.

## CORS, caching, and errors

- Public read endpoints allow cross-origin requests. Font files under `/fonts/` send `Access-Control-Allow-Origin: *` and `Cross-Origin-Resource-Policy: cross-origin` so they can be embedded from any origin.
- Successful catalog and search responses send a weak `ETag` and return `304` when `If-None-Match` matches.
- Successful responses use a short browser `max-age` with longer `s-maxage`, `stale-while-revalidate`, and `stale-if-error` directives, plus a `CDN-Cache-Control` header that sets the edge cache lifetime independently of the browser.
- Published font files are content-stable and served with `Cache-Control: public, max-age=31536000, immutable` and explicit `font/ttf`, `font/otf`, or `font/woff2` content types.
- CORS preflight responses are cached for 86400 seconds via `Access-Control-Max-Age`.
- Unsupported methods return `405` and an `Allow` header.
- Font lookup returns `404` when the requested font is not in the current catalog.
- Unexpected catalog/search errors return JSON with a stable `code` field.
- Commit metadata failures return `502` with a machine-readable error code.
- Do not assume the API provides authentication, rate-limit guarantees, or a permanent availability SLA unless those are explicitly published by the service.

## Licensing

The Typace application code is open source under the MIT license, which covers the software only. The font files are not distributed under an open-source license. Typace is font delivery infrastructure; it does not make every font's licensing terms identical, and each font keeps its own license and attribution requirements. Verify the license attached to each typeface before embedding, redistributing, modifying, or bundling it in an application.

## Related resources

- [Typace project guide](/projects/typace)
- [Live font catalog](https://typace.ace-base.cc/api/fonts)
- [Live search API](https://typace.ace-base.cc/api/search?q=Spectral)
- [Current commit metadata](https://typace.ace-base.cc/api/commit)
- [OpenAPI specification](https://typace.ace-base.cc/api/openapi.json)
- [LLM-oriented documentation](https://typace.ace-base.cc/llms.txt)

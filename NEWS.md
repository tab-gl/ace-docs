# News — publishing announcements

The `/news` page on docs.ace-base.cc reads its announcements from
`GET /api/news`. Announcements are **not stored in this repository**: they live
in Upstash Redis (the same store the Ask TAB rate limiter can use), so
publishing is an API call, not a commit or a deploy.

Only the owner of the site (and an agent acting for them) can publish, because
every write needs the admin token.

## Configuration (Vercel → Project → Settings → Environment Variables)

| Variable | Required for | Notes |
| --- | --- | --- |
| `NEWS_ADMIN_TOKEN` | publishing | A long random string. Send it as `Authorization: Bearer <token>`. Without it the endpoint is read-only and writes answer `503`. |
| `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN` | reading and writing | Upstash Redis REST credentials. `KV_REST_API_URL` / `KV_REST_API_TOKEN` (Vercel KV) are accepted instead. Without them `GET /api/news` returns `{ "items": [] }` and writes answer `503`. |

Generate a token with:

```bash
openssl rand -hex 32
```

Set the variables for Production (and Preview if you want to test there), then
redeploy so the function picks them up.

## API

Base URL: `https://docs.ace-base.cc`. All bodies are JSON.

### List (public)

```http
GET /api/news
```

Returns `{ "items": [ … ] }` — pinned announcements first, then newest first.
Cached at the edge for 60 seconds. No token needed.

### Publish

```bash
curl -X POST https://docs.ace-base.cc/api/news \
  -H "Authorization: Bearer $NEWS_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"New Ace ID CLI release","body":"**2.2.2** adds Windows x64.\n\nSee the [CLI guide](/projects/aid-cli).","url":"/projects/aid-cli"}'
```

Fields:

| Field | Required | Rules |
| --- | --- | --- |
| `title` | yes | 1–120 characters, plain text |
| `body` | yes | 1–4000 characters, Markdown (raw HTML is not rendered) |
| `url` | no | `https://…` or a path starting with `/` |
| `pinned` | no | `true` keeps it at the top of the list |

Returns `201` with `{ "item": { "id", "title", "body", "url", "pinned", "publishedAt", "updatedAt" } }`.

### Edit

```bash
curl -X PATCH https://docs.ace-base.cc/api/news \
  -H "Authorization: Bearer $NEWS_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"id":"<id>","title":"Corrected title","pinned":false}'
```

Send only the fields that change. `PUT` is accepted as an alias for `PATCH`.
Returns `200` with the updated item, or `404` when the id does not exist.

### Delete

```bash
curl -X DELETE "https://docs.ace-base.cc/api/news?id=<id>" \
  -H "Authorization: Bearer $NEWS_ADMIN_TOKEN"
```

Returns `200 { "deleted": true, "id": "…" }`, or `404` when the id does not exist.

### Errors

| Status | Body | Meaning |
| --- | --- | --- |
| `400` | `{ "error": "title is required" }` | validation failed; the message says which field |
| `401` | `{ "error": "unauthorized" }` | missing or wrong bearer token |
| `404` | `{ "error": "announcement not found" }` | unknown id |
| `405` | `{ "error": "method not allowed" }` | anything but GET/POST/PATCH/PUT/DELETE |
| `502` | `{ "error": "news storage is unavailable" }` | Redis refused the call |
| `503` | `{ "error": "news publishing is not configured…" }` | `NEWS_ADMIN_TOKEN` or Redis is not set |

## Storage layout

| Key | Type | Contents |
| --- | --- | --- |
| `ace-docs:news:item:<id>` | string | JSON of one announcement |
| `ace-docs:news:index` | sorted set | member = id, score = `publishedAt` in milliseconds |

To clear everything, delete both key patterns in the Upstash console.

## Where it shows up

- `docs/news.md` mounts `<NewsFeed />` (`docs/.vitepress/theme/components/NewsFeed.vue`), which reads `GET /api/news`.
- `docs/public/llms.txt` lists the page and the JSON endpoint.
- The nav and the sidebar link to `/news`.

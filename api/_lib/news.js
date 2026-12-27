/**
 * News for docs.ace-base.cc, stored outside the repository.
 *
 * Announcements live in Upstash Redis (the same store the Ask TAB rate limiter
 * can use), so publishing does not need a commit or a deploy. Reading is
 * public; writing needs NEWS_ADMIN_TOKEN, sent as `Authorization: Bearer …`.
 *
 *   key   ace-docs:news:item:<id>   JSON: { id, title, body, url, pinned, publishedAt, updatedAt }
 *   index ace-docs:news:index       sorted set of ids, score = publishedAt (ms)
 *
 * The owner and any agent acting for them manage it through POST / PATCH /
 * DELETE /api/news (see NEWS.md at the repository root).
 */
import crypto from "node:crypto";

export const NEWS_ITEM_PREFIX = "ace-docs:news:item:";
export const NEWS_INDEX_KEY = "ace-docs:news:index";

export const NEWS_LIMITS = Object.freeze({
  title: 120,
  body: 4000,
  url: 500,
  items: 100
});

export function resolveNewsConfig(env = {}) {
  const redisUrl = env.UPSTASH_REDIS_REST_URL || env.KV_REST_API_URL || "";
  const redisToken = env.UPSTASH_REDIS_REST_TOKEN || env.KV_REST_API_TOKEN || "";
  const adminToken = String(env.NEWS_ADMIN_TOKEN || "").trim();
  return {
    redisUrl,
    redisToken,
    adminToken,
    storage: Boolean(redisUrl && redisToken)
  };
}

/**
 * Constant-time check of an `Authorization: Bearer <token>` header. Comparing
 * SHA-256 digests gives two buffers of equal length for timingSafeEqual, so the
 * comparison leaks neither the token's content nor its length.
 */
export function isAuthorized(header, adminToken) {
  if (!adminToken) return false;
  const match = /^Bearer\s+(.+)$/i.exec(String(header || "").trim());
  if (!match) return false;
  const given = crypto.createHash("sha256").update(match[1]).digest();
  const expected = crypto.createHash("sha256").update(adminToken).digest();
  return crypto.timingSafeEqual(given, expected);
}

export function newNewsId() {
  return `${Date.now().toString(36)}-${crypto.randomBytes(4).toString("hex")}`;
}

const ID_PATTERN = /^[a-z0-9-]{6,40}$/;

export function isValidNewsId(id) {
  return ID_PATTERN.test(String(id || ""));
}

function cleanText(value) {
  return typeof value === "string" ? value.replace(/\r\n/g, "\n").trim() : "";
}

function cleanUrl(value) {
  const url = cleanText(value);
  if (!url) return "";
  if (url.startsWith("/")) return url;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:" ? parsed.toString() : null;
  } catch {
    return null;
  }
}

/**
 * Validates a create (full) or update (partial) payload.
 * Returns `{ ok: true, value }` or `{ ok: false, error }` with a sentence the
 * caller can show as-is.
 */
export function validateNewsInput(input, { partial = false } = {}) {
  const source = input && typeof input === "object" ? input : {};
  const value = {};

  if (!partial || source.title !== undefined) {
    const title = cleanText(source.title).replace(/\s+/g, " ");
    if (!title) return { ok: false, error: "title is required" };
    if (title.length > NEWS_LIMITS.title) return { ok: false, error: `title must be at most ${NEWS_LIMITS.title} characters` };
    value.title = title;
  }

  if (!partial || source.body !== undefined) {
    const body = cleanText(source.body);
    if (!body) return { ok: false, error: "body is required" };
    if (body.length > NEWS_LIMITS.body) return { ok: false, error: `body must be at most ${NEWS_LIMITS.body} characters` };
    value.body = body;
  }

  if (source.url !== undefined) {
    const url = cleanUrl(source.url);
    if (url === null) return { ok: false, error: "url must be an http(s) URL or a path that starts with /" };
    if (url.length > NEWS_LIMITS.url) return { ok: false, error: `url must be at most ${NEWS_LIMITS.url} characters` };
    value.url = url;
  }

  if (source.pinned !== undefined) {
    if (typeof source.pinned !== "boolean") return { ok: false, error: "pinned must be true or false" };
    value.pinned = source.pinned;
  }

  return { ok: true, value };
}

/** Pinned first, then newest first. */
export function sortNews(items) {
  return [...items].sort((a, b) => {
    if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
    return Date.parse(b.publishedAt || 0) - Date.parse(a.publishedAt || 0);
  });
}

/**
 * Minimal Upstash Redis REST client: one command per POST, or a pipeline.
 * No SDK, matching api/_lib/rate-limit.js.
 */
export function createNewsStore({ redisUrl = "", redisToken = "", fetchImpl = globalThis.fetch } = {}) {
  const base = String(redisUrl || "").replace(/\/+$/, "");
  const storage = Boolean(base && redisToken && typeof fetchImpl === "function");

  async function send(path, body) {
    const response = await fetchImpl(`${base}${path}`, {
      method: "POST",
      headers: { authorization: `Bearer ${redisToken}`, "content-type": "application/json" },
      body: JSON.stringify(body)
    });
    if (!response.ok) throw new Error(`news store failed (${response.status})`);
    return response.json();
  }

  async function pipeline(commands) {
    const results = await send("/pipeline", commands);
    return results.map((entry) => entry?.result);
  }

  async function list() {
    if (!storage) return [];
    const ids = (await send("", ["ZREVRANGE", NEWS_INDEX_KEY, 0, NEWS_LIMITS.items - 1]))?.result || [];
    if (!Array.isArray(ids) || !ids.length) return [];
    const values = await pipeline(ids.map((id) => ["GET", `${NEWS_ITEM_PREFIX}${id}`]));
    const items = [];
    for (const raw of values) {
      if (typeof raw !== "string") continue;
      try {
        items.push(JSON.parse(raw));
      } catch {
        /* a malformed entry is skipped, not fatal */
      }
    }
    return sortNews(items);
  }

  async function get(id) {
    if (!storage || !isValidNewsId(id)) return null;
    const raw = (await send("", ["GET", `${NEWS_ITEM_PREFIX}${id}`]))?.result;
    if (typeof raw !== "string") return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  async function create(fields) {
    const now = new Date().toISOString();
    const item = {
      id: newNewsId(),
      title: fields.title,
      body: fields.body,
      url: fields.url || "",
      pinned: Boolean(fields.pinned),
      publishedAt: now,
      updatedAt: now
    };
    await pipeline([
      ["SET", `${NEWS_ITEM_PREFIX}${item.id}`, JSON.stringify(item)],
      ["ZADD", NEWS_INDEX_KEY, Date.parse(now), item.id]
    ]);
    return item;
  }

  async function update(id, fields) {
    const existing = await get(id);
    if (!existing) return null;
    const item = { ...existing, ...fields, id: existing.id, updatedAt: new Date().toISOString() };
    await send("", ["SET", `${NEWS_ITEM_PREFIX}${item.id}`, JSON.stringify(item)]);
    return item;
  }

  async function remove(id) {
    const existing = await get(id);
    if (!existing) return false;
    await pipeline([
      ["DEL", `${NEWS_ITEM_PREFIX}${id}`],
      ["ZREM", NEWS_INDEX_KEY, id]
    ]);
    return true;
  }

  return { storage, list, get, create, update, remove };
}

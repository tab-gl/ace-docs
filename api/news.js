/**
 * /api/news — announcements for docs.ace-base.cc.
 *
 *   GET    /api/news            public list, pinned first then newest first
 *   POST   /api/news            create   { title, body, url?, pinned? }
 *   PATCH  /api/news            update   { id, title?, body?, url?, pinned? }
 *   DELETE /api/news?id=<id>    delete
 *
 * Writes need either `Authorization: Bearer $NEWS_ADMIN_TOKEN` (scripts and
 * agents) or the session cookie set by signing in at /admin/news
 * (POST /api/news-auth with $NEWS_ADMIN_PASSWORD). With neither variable the
 * endpoint stays read-only. Storage is Upstash Redis (UPSTASH_REDIS_REST_URL
 * / _TOKEN, or KV_REST_API_URL / _TOKEN); without it the list is empty and
 * writes answer 503. See NEWS.md at the repository root.
 */
import {
  createNewsStore,
  isAuthorized,
  isValidNewsId,
  resolveNewsConfig,
  validateNewsInput
} from "./_lib/news.js";
import { hasAdminSession, resolveNewsAuthConfig } from "./_lib/news-auth.js";

export const config = { maxDuration: 15 };

const MAX_BODY_BYTES = 16 * 1024;

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject(Object.assign(new Error("payload too large"), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      if (!chunks.length) return resolve({});
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString("utf8")));
      } catch {
        reject(Object.assign(new Error("invalid JSON body"), { status: 400 }));
      }
    });
    req.on("error", reject);
  });
}

function sendJson(res, status, body, headers = {}) {
  res.writeHead(status, { "content-type": "application/json; charset=utf-8", ...headers });
  res.end(JSON.stringify(body));
}

function fail(res, status, error, headers = {}) {
  sendJson(res, status, { error }, headers);
}

export default async function handler(req, res) {
  const method = String(req.method || "GET").toUpperCase();
  const settings = resolveNewsConfig(process.env);
  const store = createNewsStore(settings);

  if (method === "GET" || method === "HEAD") {
    try {
      const items = await store.list();
      sendJson(
        res,
        200,
        { items },
        { "cache-control": "public, s-maxage=60, stale-while-revalidate=300" }
      );
    } catch (error) {
      console.error("news: list failed", error.message);
      sendJson(res, 200, { items: [] }, { "cache-control": "no-store" });
    }
    return;
  }

  if (method !== "POST" && method !== "PATCH" && method !== "PUT" && method !== "DELETE") {
    fail(res, 405, "method not allowed", { allow: "GET, POST, PATCH, DELETE" });
    return;
  }

  const auth = resolveNewsAuthConfig(process.env);
  if (!settings.adminToken && !auth.password) {
    fail(res, 503, "news publishing is not configured (NEWS_ADMIN_TOKEN or NEWS_ADMIN_PASSWORD is not set)");
    return;
  }
  const authorized =
    isAuthorized(req.headers.authorization, settings.adminToken) || hasAdminSession(req, auth.password);
  if (!authorized) {
    fail(res, 401, "unauthorized");
    return;
  }
  if (!store.storage) {
    fail(res, 503, "news storage is not configured (Upstash Redis credentials are missing)");
    return;
  }

  if (method === "DELETE") {
    let id = "";
    try {
      const url = new URL(req.url || "/", "http://localhost");
      id = url.searchParams.get("id") || "";
    } catch {
      id = "";
    }
    if (!isValidNewsId(id)) {
      fail(res, 400, "id is required");
      return;
    }
    try {
      const removed = await store.remove(id);
      if (!removed) return fail(res, 404, "announcement not found");
      sendJson(res, 200, { deleted: true, id });
    } catch (error) {
      console.error("news: delete failed", error.message);
      fail(res, 502, "news storage is unavailable");
    }
    return;
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch (error) {
    fail(res, error.status || 400, error.message);
    return;
  }

  if (method === "POST") {
    const checked = validateNewsInput(body);
    if (!checked.ok) return fail(res, 400, checked.error);
    try {
      const item = await store.create(checked.value);
      sendJson(res, 201, { item }, { "cache-control": "no-store" });
    } catch (error) {
      console.error("news: create failed", error.message);
      fail(res, 502, "news storage is unavailable");
    }
    return;
  }

  // PATCH / PUT
  const id = String(body?.id || "");
  if (!isValidNewsId(id)) {
    fail(res, 400, "id is required");
    return;
  }
  const checked = validateNewsInput(body, { partial: true });
  if (!checked.ok) return fail(res, 400, checked.error);
  if (!Object.keys(checked.value).length) {
    fail(res, 400, "nothing to update: send title, body, url or pinned");
    return;
  }
  try {
    const item = await store.update(id, checked.value);
    if (!item) return fail(res, 404, "announcement not found");
    sendJson(res, 200, { item }, { "cache-control": "no-store" });
  } catch (error) {
    console.error("news: update failed", error.message);
    fail(res, 502, "news storage is unavailable");
  }
}

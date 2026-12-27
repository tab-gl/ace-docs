/**
 * /api/news-auth — password login for the /admin/news panel.
 *
 *   GET     /api/news-auth            { configured, authenticated }
 *   POST    /api/news-auth            { password } -> sets the session cookie
 *   DELETE  /api/news-auth            clears the session cookie (sign out)
 *
 * The password is NEWS_ADMIN_PASSWORD. Without it the panel cannot sign in and
 * writes stay closed unless NEWS_ADMIN_TOKEN is set for the Bearer flow.
 */
import {
  NEWS_SESSION_TTL_MS,
  checkPassword,
  clearSessionCookie,
  createSessionValue,
  hasAdminSession,
  resolveNewsAuthConfig,
  sessionCookie
} from "./_lib/news-auth.js";
import { clientKey, createLimiterFromEnv } from "./_lib/rate-limit.js";

export const config = { maxDuration: 10 };

const MAX_BODY_BYTES = 4 * 1024;
// Wrong passwords are cheap to try, so cap attempts per IP across instances
// (shared Upstash limiter when configured, per-instance memory otherwise).
const limiter = createLimiterFromEnv(process.env, { limit: 10, windowMs: 10 * 60 * 1000 });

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
  const settings = resolveNewsAuthConfig(process.env);
  const configured = Boolean(settings.password);

  if (method === "GET" || method === "HEAD") {
    sendJson(
      res,
      200,
      { configured, authenticated: configured && hasAdminSession(req, settings.password) },
      { "cache-control": "no-store" }
    );
    return;
  }

  if (method === "DELETE") {
    sendJson(res, 200, { authenticated: false }, { "cache-control": "no-store", "set-cookie": clearSessionCookie() });
    return;
  }

  if (method !== "POST") {
    fail(res, 405, "method not allowed", { allow: "GET, POST, DELETE" });
    return;
  }

  if (!configured) {
    fail(res, 503, "news admin login is not configured (NEWS_ADMIN_PASSWORD is not set)");
    return;
  }

  const limit = await limiter.check(`news-auth:${clientKey(req.headers)}`);
  if (!limit.allowed) {
    fail(res, 429, "too many sign-in attempts, try again later", {
      "retry-after": String(limit.retryAfter),
      "cache-control": "no-store"
    });
    return;
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch (error) {
    fail(res, error.status || 400, error.message);
    return;
  }

  const password = typeof body?.password === "string" ? body.password : "";
  if (!password) {
    fail(res, 400, "password is required");
    return;
  }
  if (!checkPassword(password, settings.password)) {
    fail(res, 401, "wrong password");
    return;
  }

  const value = createSessionValue({ password: settings.password, ttlMs: NEWS_SESSION_TTL_MS });
  sendJson(res, 200, { authenticated: true }, { "cache-control": "no-store", "set-cookie": sessionCookie(value) });
}

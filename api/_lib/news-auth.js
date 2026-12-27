/**
 * Password login for the /admin/news panel.
 *
 * NEWS_ADMIN_PASSWORD is the shared secret. A correct password sets a signed
 * session cookie: `<expires-ms>.<HMAC-SHA256(expires-ms)>`, keyed by the
 * password itself, so changing the password ends every session. The cookie is
 * HttpOnly, Secure, SameSite=Strict and scoped to /api, where the news write
 * endpoints live. NEWS_ADMIN_TOKEN keeps working for scripts and agents.
 */
import crypto from "node:crypto";

export const NEWS_SESSION_COOKIE = "ace_news_admin";
export const NEWS_SESSION_TTL_MS = 12 * 60 * 60 * 1000;

export function resolveNewsAuthConfig(env = {}) {
  return {
    password: String(env.NEWS_ADMIN_PASSWORD || "").trim(),
    adminToken: String(env.NEWS_ADMIN_TOKEN || "").trim()
  };
}

function digest(value) {
  return crypto.createHash("sha256").update(String(value)).digest();
}

/** Constant-time password check; an unset password never matches. */
export function checkPassword(given, password) {
  if (!password || typeof given !== "string" || !given) return false;
  return crypto.timingSafeEqual(digest(given), digest(password));
}

function sign(payload, password) {
  return crypto.createHmac("sha256", digest(password)).update(payload).digest("base64url");
}

export function createSessionValue({ password, now = Date.now(), ttlMs = NEWS_SESSION_TTL_MS } = {}) {
  if (!password) return "";
  const payload = String(now + ttlMs);
  return `${payload}.${sign(payload, password)}`;
}

export function verifySessionValue(value, { password, now = Date.now() } = {}) {
  if (!password || typeof value !== "string") return false;
  const separator = value.indexOf(".");
  if (separator === -1) return false;
  const payload = value.slice(0, separator);
  const signature = value.slice(separator + 1);
  if (!/^\d+$/.test(payload) || !signature) return false;
  if (Number(payload) <= now) return false;
  const expected = Buffer.from(sign(payload, password));
  const given = Buffer.from(signature);
  return given.length === expected.length && crypto.timingSafeEqual(given, expected);
}

export function parseCookieHeader(header) {
  const cookies = {};
  for (const part of String(header || "").split(";")) {
    const index = part.indexOf("=");
    if (index === -1) continue;
    const name = part.slice(0, index).trim();
    if (!name) continue;
    let value = part.slice(index + 1).trim();
    try {
      value = decodeURIComponent(value);
    } catch {
      /* keep the raw value */
    }
    cookies[name] = value;
  }
  return cookies;
}

export function sessionCookie(value, { maxAge = Math.floor(NEWS_SESSION_TTL_MS / 1000) } = {}) {
  return `${NEWS_SESSION_COOKIE}=${value}; Path=/api; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAge}`;
}

export function clearSessionCookie() {
  return `${NEWS_SESSION_COOKIE}=; Path=/api; HttpOnly; Secure; SameSite=Strict; Max-Age=0`;
}

/** True when the request carries a valid admin session cookie. */
export function hasAdminSession(req, password) {
  const cookies = parseCookieHeader(req?.headers?.cookie);
  return verifySessionValue(cookies[NEWS_SESSION_COOKIE], { password });
}

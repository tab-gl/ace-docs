import test from "node:test";
import assert from "node:assert/strict";
import { Readable } from "node:stream";

import handler from "../../api/news.js";
import newsAuthHandler from "../../api/news-auth.js";

import {
  NEWS_SESSION_COOKIE,
  checkPassword,
  createSessionValue,
  parseCookieHeader,
  verifySessionValue
} from "../../api/_lib/news-auth.js";

import {
  NEWS_INDEX_KEY,
  NEWS_ITEM_PREFIX,
  createNewsStore,
  isAuthorized,
  isValidNewsId,
  newNewsId,
  resolveNewsConfig,
  sortNews,
  validateNewsInput
} from "../../api/_lib/news.js";

/** A tiny in-memory Upstash REST fake: single commands and /pipeline. */
function fakeRedis() {
  const strings = new Map();
  const zsets = new Map();

  const run = ([command, ...args]) => {
    switch (String(command).toUpperCase()) {
      case "GET":
        return strings.has(args[0]) ? strings.get(args[0]) : null;
      case "SET":
        strings.set(args[0], args[1]);
        return "OK";
      case "DEL": {
        const had = strings.delete(args[0]) || zsets.delete(args[0]);
        return had ? 1 : 0;
      }
      case "ZADD": {
        const set = zsets.get(args[0]) || new Map();
        set.set(String(args[2]), Number(args[1]));
        zsets.set(args[0], set);
        return 1;
      }
      case "ZREM": {
        const set = zsets.get(args[0]);
        return set && set.delete(String(args[1])) ? 1 : 0;
      }
      case "ZREVRANGE": {
        const set = zsets.get(args[0]) || new Map();
        return [...set.entries()]
          .sort((a, b) => b[1] - a[1])
          .slice(Number(args[1]), Number(args[2]) + 1)
          .map(([id]) => id);
      }
      default:
        throw new Error(`fake redis: unsupported command ${command}`);
    }
  };

  const fetchImpl = async (url, init) => {
    const body = JSON.parse(init.body);
    if (String(url).endsWith("/pipeline")) {
      return new Response(JSON.stringify(body.map((command) => ({ result: run(command) }))), { status: 200 });
    }
    return new Response(JSON.stringify({ result: run(body) }), { status: 200 });
  };

  return { fetchImpl, strings, zsets };
}

test("only a matching bearer token is authorized", () => {
  const token = "s3cret-token";
  assert.equal(isAuthorized(`Bearer ${token}`, token), true);
  assert.equal(isAuthorized(`bearer ${token}`, token), true);
  assert.equal(isAuthorized(`Bearer ${token}x`, token), false);
  assert.equal(isAuthorized("Bearer wrong", token), false);
  assert.equal(isAuthorized("", token), false);
  assert.equal(isAuthorized(undefined, token), false);
  // No configured token means publishing is closed, not open.
  assert.equal(isAuthorized(`Bearer ${token}`, ""), false);
});

test("news input is validated field by field", () => {
  const ok = validateNewsInput({ title: "  Hello  world ", body: "Body text" });
  assert.equal(ok.ok, true);
  assert.equal(ok.value.title, "Hello world");
  assert.equal(ok.value.url, undefined, "url is optional");

  assert.equal(validateNewsInput({ body: "x" }).error, "title is required");
  assert.equal(validateNewsInput({ title: "x" }).error, "body is required");
  assert.equal(validateNewsInput({ title: "x".repeat(121), body: "y" }).ok, false);
  assert.equal(validateNewsInput({ title: "t", body: "y".repeat(4001) }).ok, false);
  assert.equal(validateNewsInput({ title: "t", body: "b", url: "javascript:alert(1)" }).ok, false);
  assert.equal(validateNewsInput({ title: "t", body: "b", url: "/projects/aid-cli" }).value.url, "/projects/aid-cli");
  assert.equal(validateNewsInput({ title: "t", body: "b", pinned: "yes" }).ok, false);

  // A partial update only checks the fields it is given.
  const partial = validateNewsInput({ pinned: true }, { partial: true });
  assert.deepEqual(partial.value, { pinned: true });
  assert.equal(validateNewsInput({ title: "" }, { partial: true }).ok, false);
});

test("news sorts pinned first, then newest first", () => {
  const items = sortNews([
    { id: "a", pinned: false, publishedAt: "2026-12-01T00:00:00.000Z" },
    { id: "b", pinned: true, publishedAt: "2026-11-01T00:00:00.000Z" },
    { id: "c", pinned: false, publishedAt: "2026-12-20T00:00:00.000Z" }
  ]);
  assert.deepEqual(items.map((item) => item.id), ["b", "c", "a"]);
});

test("news ids are url-safe and validated", () => {
  const id = newNewsId();
  assert.equal(isValidNewsId(id), true);
  assert.equal(isValidNewsId("../../etc"), false);
  assert.equal(isValidNewsId(""), false);
});

test("the store creates, lists, updates and deletes announcements", async () => {
  const redis = fakeRedis();
  const store = createNewsStore({
    redisUrl: "https://redis.test",
    redisToken: "k",
    fetchImpl: redis.fetchImpl
  });

  assert.equal(store.storage, true);
  assert.deepEqual(await store.list(), []);

  const created = await store.create({ title: "First", body: "Hello", url: "", pinned: false });
  assert.equal(created.title, "First");
  assert.ok(redis.strings.has(`${NEWS_ITEM_PREFIX}${created.id}`));
  assert.ok(redis.zsets.get(NEWS_INDEX_KEY).has(created.id));

  const listed = await store.list();
  assert.equal(listed.length, 1);
  assert.equal(listed[0].id, created.id);

  const updated = await store.update(created.id, { title: "First, corrected", pinned: true });
  assert.equal(updated.title, "First, corrected");
  assert.equal(updated.pinned, true);
  assert.equal(updated.id, created.id);

  assert.equal(await store.remove(created.id), true);
  assert.deepEqual(await store.list(), []);
  assert.equal(await store.remove(created.id), false);
  assert.equal(await store.update("does-not-exist", { title: "x" }), null);
});

test("without Redis credentials the store reads as empty and never throws", async () => {
  const store = createNewsStore({ redisUrl: "", redisToken: "" });
  assert.equal(store.storage, false);
  assert.deepEqual(await store.list(), []);
  assert.equal(await store.get("anything"), null);
});

test("news config reads Upstash or Vercel KV names", () => {
  const upstash = resolveNewsConfig({ UPSTASH_REDIS_REST_URL: "u", UPSTASH_REDIS_REST_TOKEN: "t", NEWS_ADMIN_TOKEN: " x " });
  assert.equal(upstash.storage, true);
  assert.equal(upstash.adminToken, "x");

  const kv = resolveNewsConfig({ KV_REST_API_URL: "u", KV_REST_API_TOKEN: "t" });
  assert.equal(kv.storage, true);
  assert.equal(kv.adminToken, "");
  assert.equal(kv.storage && kv.adminToken ? true : false, false);
});

function fakeRequest({ method = "GET", url = "/api/news", headers = {}, body = null } = {}) {
  const stream = Readable.from(body ? [Buffer.from(JSON.stringify(body))] : []);
  stream.method = method;
  stream.url = url;
  stream.headers = headers;
  return stream;
}

function fakeResponse() {
  let status = 0;
  let payload = "";
  const headers = {};
  return {
    writeHead(code, extra = {}) {
      status = code;
      Object.assign(headers, extra);
    },
    end(chunk = "") {
      payload += chunk;
    },
    get status() {
      return status;
    },
    get headers() {
      return headers;
    },
    get json() {
      try {
        return JSON.parse(payload);
      } catch {
        return null;
      }
    }
  };
}

test("the news endpoint reads publicly and refuses writes without the token", async () => {
  const saved = { token: process.env.NEWS_ADMIN_TOKEN, password: process.env.NEWS_ADMIN_PASSWORD, url: process.env.UPSTASH_REDIS_REST_URL, key: process.env.UPSTASH_REDIS_REST_TOKEN };
  delete process.env.UPSTASH_REDIS_REST_URL;
  delete process.env.UPSTASH_REDIS_REST_TOKEN;
  delete process.env.NEWS_ADMIN_PASSWORD;

  try {
    // GET is public; with no storage configured the list is simply empty.
    process.env.NEWS_ADMIN_TOKEN = "";
    const listRes = fakeResponse();
    await handler(fakeRequest({ method: "GET" }), listRes);
    assert.equal(listRes.status, 200);
    assert.deepEqual(listRes.json, { items: [] });
    assert.match(listRes.headers["cache-control"], /s-maxage=60/);

    // No admin token configured: writes are closed, not open.
    const closedRes = fakeResponse();
    await handler(fakeRequest({ method: "POST", body: { title: "t", body: "b" } }), closedRes);
    assert.equal(closedRes.status, 503);

    // With a token configured, a missing or wrong bearer is refused.
    process.env.NEWS_ADMIN_TOKEN = "secret-token";
    const anonymous = fakeResponse();
    await handler(fakeRequest({ method: "POST", body: { title: "t", body: "b" } }), anonymous);
    assert.equal(anonymous.status, 401);

    const wrong = fakeResponse();
    await handler(fakeRequest({ method: "POST", headers: { authorization: "Bearer nope" }, body: { title: "t", body: "b" } }), wrong);
    assert.equal(wrong.status, 401);

    // Correct token, but no Redis credentials yet.
    const noStore = fakeResponse();
    await handler(fakeRequest({ method: "POST", headers: { authorization: "Bearer secret-token" }, body: { title: "t", body: "b" } }), noStore);
    assert.equal(noStore.status, 503);

    const badMethod = fakeResponse();
    await handler(fakeRequest({ method: "TRACE" }), badMethod);
    assert.equal(badMethod.status, 405);
    assert.equal(badMethod.headers.allow, "GET, POST, PATCH, DELETE");
  } finally {
    if (saved.token === undefined) delete process.env.NEWS_ADMIN_TOKEN;
    else process.env.NEWS_ADMIN_TOKEN = saved.token;
    if (saved.password === undefined) delete process.env.NEWS_ADMIN_PASSWORD;
    else process.env.NEWS_ADMIN_PASSWORD = saved.password;
    if (saved.url !== undefined) process.env.UPSTASH_REDIS_REST_URL = saved.url;
    if (saved.key !== undefined) process.env.UPSTASH_REDIS_REST_TOKEN = saved.key;
  }
});

test("admin session cookies are signed, expire and die when the password changes", () => {
  const value = createSessionValue({ password: "panel-password", now: 1000, ttlMs: 1000 });
  assert.equal(verifySessionValue(value, { password: "panel-password", now: 1500 }), true);
  assert.equal(verifySessionValue(value, { password: "panel-password", now: 2001 }), false, "expired");
  assert.equal(verifySessionValue(value, { password: "other-password", now: 1500 }), false, "password changed");
  assert.equal(verifySessionValue(`${value}x`, { password: "panel-password", now: 1500 }), false, "tampered");
  assert.equal(verifySessionValue("", { password: "panel-password", now: 1500 }), false);
  assert.equal(verifySessionValue(value, { password: "", now: 1500 }), false, "no password configured");
  assert.equal(createSessionValue({ password: "" }), "", "no password, no session");

  assert.equal(checkPassword("panel-password", "panel-password"), true);
  assert.equal(checkPassword("panel-passwordx", "panel-password"), false);
  assert.equal(checkPassword("", "panel-password"), false);
  assert.equal(checkPassword("panel-password", ""), false);

  assert.deepEqual(parseCookieHeader(`a=1; ${NEWS_SESSION_COOKIE}=abc.def`), { a: "1", [NEWS_SESSION_COOKIE]: "abc.def" });
});

test("the admin panel signs in with a password and its cookie authorizes news writes", async () => {
  const saved = {
    token: process.env.NEWS_ADMIN_TOKEN,
    password: process.env.NEWS_ADMIN_PASSWORD,
    url: process.env.UPSTASH_REDIS_REST_URL,
    key: process.env.UPSTASH_REDIS_REST_TOKEN
  };
  delete process.env.UPSTASH_REDIS_REST_URL;
  delete process.env.UPSTASH_REDIS_REST_TOKEN;
  process.env.NEWS_ADMIN_TOKEN = "";
  process.env.NEWS_ADMIN_PASSWORD = "panel-password";

  try {
    const anonymous = fakeResponse();
    await newsAuthHandler(fakeRequest({ url: "/api/news-auth" }), anonymous);
    assert.equal(anonymous.status, 200);
    assert.deepEqual(anonymous.json, { configured: true, authenticated: false });

    const wrong = fakeResponse();
    await newsAuthHandler(fakeRequest({ method: "POST", url: "/api/news-auth", body: { password: "nope" } }), wrong);
    assert.equal(wrong.status, 401);
    assert.equal(wrong.headers["set-cookie"], undefined);

    const missing = fakeResponse();
    await newsAuthHandler(fakeRequest({ method: "POST", url: "/api/news-auth", body: {} }), missing);
    assert.equal(missing.status, 400);

    const signedIn = fakeResponse();
    await newsAuthHandler(fakeRequest({ method: "POST", url: "/api/news-auth", body: { password: "panel-password" } }), signedIn);
    assert.equal(signedIn.status, 200);
    assert.deepEqual(signedIn.json, { authenticated: true });
    const setCookie = String(signedIn.headers["set-cookie"] || "");
    assert.match(setCookie, new RegExp(`^${NEWS_SESSION_COOKIE}=`));
    assert.match(setCookie, /HttpOnly/);
    assert.match(setCookie, /Secure/);
    assert.match(setCookie, /SameSite=Strict/);
    assert.match(setCookie, /Path=\/api/);
    const cookie = setCookie.split(";")[0];

    const session = fakeResponse();
    await newsAuthHandler(fakeRequest({ url: "/api/news-auth", headers: { cookie } }), session);
    assert.deepEqual(session.json, { configured: true, authenticated: true });

    // The cookie authorizes a news write: past auth, so the only refusal left is
    // the missing Redis storage (503), not 401.
    const write = fakeResponse();
    await handler(fakeRequest({ method: "POST", headers: { cookie }, body: { title: "t", body: "b" } }), write);
    assert.equal(write.status, 503);
    assert.match(write.json.error, /news storage/);

    const noCookie = fakeResponse();
    await handler(fakeRequest({ method: "POST", body: { title: "t", body: "b" } }), noCookie);
    assert.equal(noCookie.status, 401);

    const signOut = fakeResponse();
    await newsAuthHandler(fakeRequest({ method: "DELETE", url: "/api/news-auth" }), signOut);
    assert.equal(signOut.status, 200);
    assert.match(String(signOut.headers["set-cookie"]), /Max-Age=0/);
  } finally {
    if (saved.token === undefined) delete process.env.NEWS_ADMIN_TOKEN;
    else process.env.NEWS_ADMIN_TOKEN = saved.token;
    if (saved.password === undefined) delete process.env.NEWS_ADMIN_PASSWORD;
    else process.env.NEWS_ADMIN_PASSWORD = saved.password;
    if (saved.url !== undefined) process.env.UPSTASH_REDIS_REST_URL = saved.url;
    if (saved.key !== undefined) process.env.UPSTASH_REDIS_REST_TOKEN = saved.key;
  }
});

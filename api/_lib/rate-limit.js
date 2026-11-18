/**
 * Rate limiting for ACE Assistant.
 *
 * Two backends, same interface:
 *
 *   shared  Upstash Redis REST (also what Vercel KV exposes) — one counter per
 *           IP across every instance and region, so the advertised limit is a
 *           real limit. Enabled by UPSTASH_REDIS_REST_URL/_TOKEN or
 *           KV_REST_API_URL/_TOKEN, no SDK required.
 *   memory  A fixed window per warm instance. The zero-config default, kept as
 *           the fallback when the shared store is not configured or a call to
 *           it fails, so a Redis outage degrades the limit instead of taking
 *           the assistant down.
 */

const MAX_TRACKED_KEYS = 5000;

export function createMemoryLimiter({ limit = 20, windowMs = 10 * 60 * 1000 } = {}) {
  const buckets = new Map();
  return {
    limit,
    windowMs,
    check(key, now = Date.now()) {
      const bucket = buckets.get(key);
      if (!bucket || bucket.resetAt <= now) {
        if (buckets.size >= MAX_TRACKED_KEYS) {
          for (const [entryKey, entry] of buckets) {
            if (entry.resetAt <= now) buckets.delete(entryKey);
          }
          if (buckets.size >= MAX_TRACKED_KEYS) buckets.clear();
        }
        buckets.set(key, { count: 1, resetAt: now + windowMs });
        return { allowed: true, remaining: limit - 1, retryAfter: 0, backend: "memory" };
      }
      if (bucket.count >= limit) {
        return {
          allowed: false,
          remaining: 0,
          retryAfter: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)),
          backend: "memory"
        };
      }
      bucket.count += 1;
      return { allowed: true, remaining: limit - bucket.count, retryAfter: 0, backend: "memory" };
    },
    clear() {
      buckets.clear();
    }
  };
}

/** Reads Upstash/Vercel KV credentials from the environment, if present. */
export function resolveRateLimitConfig(env = {}) {
  const redisUrl = env.UPSTASH_REDIS_REST_URL || env.KV_REST_API_URL || "";
  const redisToken = env.UPSTASH_REDIS_REST_TOKEN || env.KV_REST_API_TOKEN || "";
  return {
    limit: Number(env.ACE_ASSISTANT_RATE_LIMIT || 20),
    windowMs: Number(env.ACE_ASSISTANT_RATE_WINDOW_MS || 10 * 60 * 1000),
    redisUrl,
    redisToken,
    shared: Boolean(redisUrl && redisToken)
  };
}

async function checkShared(config, key, fetchImpl) {
  const seconds = Math.max(1, Math.ceil(config.windowMs / 1000));
  const redisKey = `ace:assistant:rl:${key}`;
  const response = await fetchImpl(`${config.redisUrl.replace(/\/+$/, "")}/pipeline`, {
    method: "POST",
    headers: {
      authorization: `Bearer ${config.redisToken}`,
      "content-type": "application/json"
    },
    body: JSON.stringify([
      ["INCR", redisKey],
      ["EXPIRE", redisKey, seconds, "NX"],
      ["TTL", redisKey]
    ])
  });
  if (!response.ok) throw new Error(`shared limiter failed (${response.status})`);

  const results = await response.json();
  const count = Number(results?.[0]?.result ?? 0);
  const ttl = Number(results?.[2]?.result ?? seconds);
  const retryAfter = Math.max(1, ttl > 0 ? ttl : seconds);

  if (count > config.limit) {
    return { allowed: false, remaining: 0, retryAfter, backend: "shared" };
  }
  return {
    allowed: true,
    remaining: Math.max(0, config.limit - count),
    retryAfter: 0,
    backend: "shared"
  };
}

/**
 * @param {object} options
 * @param {number} [options.limit]
 * @param {number} [options.windowMs]
 * @param {string} [options.redisUrl]
 * @param {string} [options.redisToken]
 * @param {typeof fetch} [options.fetchImpl]
 * @param {Pick<Console, "warn">} [options.logger]
 */
export function createRateLimiter({
  limit = 20,
  windowMs = 10 * 60 * 1000,
  redisUrl = "",
  redisToken = "",
  fetchImpl = globalThis.fetch,
  logger = console
} = {}) {
  const config = { limit, windowMs, redisUrl, redisToken, shared: Boolean(redisUrl && redisToken) };
  const memory = createMemoryLimiter({ limit, windowMs });

  return {
    limit,
    windowMs,
    shared: config.shared,
    memory,
    async check(key, now = Date.now()) {
      if (config.shared && typeof fetchImpl === "function") {
        try {
          return await checkShared(config, key, fetchImpl);
        } catch (error) {
          logger?.warn?.(`assistant: shared rate limiter unavailable, using memory (${error.message})`);
        }
      }
      return memory.check(key, now);
    }
  };
}

/** Builds the limiter the endpoint uses, from process.env. */
export function createLimiterFromEnv(env = {}, options = {}) {
  const config = resolveRateLimitConfig(env);
  return createRateLimiter({
    limit: config.limit,
    windowMs: config.windowMs,
    redisUrl: config.redisUrl,
    redisToken: config.redisToken,
    ...options
  });
}

/** Vercel puts the client address in x-forwarded-for. */
export function clientKey(headers) {
  const forwarded = headers["x-forwarded-for"];
  const raw = Array.isArray(forwarded) ? forwarded[0] : forwarded;
  const first = String(raw || "").split(",")[0].trim();
  return first || String(headers["x-real-ip"] || "unknown");
}

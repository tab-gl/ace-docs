/**
 * Best-effort fixed-window rate limiting.
 *
 * Serverless instances are short-lived and horizontally scaled, so this limits
 * abuse per warm instance rather than providing a global quota. It costs
 * nothing and needs no extra service; if you need a hard global limit, put
 * Vercel's own rate limiting or an Upstash Redis counter in front of the route.
 */

const buckets = new Map();
const MAX_TRACKED_KEYS = 5000;

export function createRateLimiter({ limit = 20, windowMs = 10 * 60 * 1000 } = {}) {
  return {
    limit,
    windowMs,
    /** Returns { allowed, remaining, retryAfter } and counts the hit. */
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
        return { allowed: true, remaining: limit - 1, retryAfter: 0 };
      }
      if (bucket.count >= limit) {
        return {
          allowed: false,
          remaining: 0,
          retryAfter: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000))
        };
      }
      bucket.count += 1;
      return { allowed: true, remaining: limit - bucket.count, retryAfter: 0 };
    }
  };
}

export function resetRateLimiter() {
  buckets.clear();
}

/** Vercel puts the client address in x-forwarded-for. */
export function clientKey(headers) {
  const forwarded = headers["x-forwarded-for"];
  const raw = Array.isArray(forwarded) ? forwarded[0] : forwarded;
  const first = String(raw || "").split(",")[0].trim();
  return first || String(headers["x-real-ip"] || "unknown");
}

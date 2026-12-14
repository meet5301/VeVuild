import "server-only";
import crypto from "node:crypto";

const WINDOW_SECONDS = 600;
const MAX_REQUESTS = 5;

export function getClientIp(request) {
  const cfIp = request.headers.get("cf-connecting-ip");
  const realIp = request.headers.get("x-real-ip");
  const fwd = request.headers.get("x-forwarded-for");
  const raw =
    (cfIp || realIp || (fwd ? fwd.split(",")[0] : "") || "unknown")
      .trim()
      .slice(0, 64);
  return raw || "unknown";
}

function hashKey(scope, ip) {
  return (
    "rl:" +
    scope +
    ":" +
    crypto.createHash("sha256").update(`${scope}:${ip}`).digest("hex").slice(0, 32)
  );
}

function checkMemoryRateLimit(key) {
  if (!globalThis.__vevuildRateLimitStore) {
    globalThis.__vevuildRateLimitStore = new Map();
  }
  const store = globalThis.__vevuildRateLimitStore;
  const now = Date.now();

  if (store.size > 5000) {
    for (const [k, entry] of store.entries()) {
      if (entry.resetAt <= now) store.delete(k);
    }
  }

  const existing = store.get(key);
  if (!existing || existing.resetAt <= now) {
    store.set(key, { count: 1, resetAt: now + WINDOW_SECONDS * 1000 });
    return { allowed: true, retryAfter: 0 };
  }

  if (existing.count >= MAX_REQUESTS) {
    const retryAfter = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
    return { allowed: false, retryAfter };
  }

  existing.count += 1;
  return { allowed: true, retryAfter: 0 };
}

export async function checkRateLimit(request, scope) {
  const ip = getClientIp(request);
  const key = hashKey(scope, ip);

  const upstashUrl = (process.env.UPSTASH_REDIS_REST_URL || "").trim();
  const upstashToken = (process.env.UPSTASH_REDIS_REST_TOKEN || "").trim();

  if (upstashUrl && upstashToken) {
    try {
      const endpoint = upstashUrl.replace(/\/+$/, "") + "/pipeline";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${upstashToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify([
          ["INCR", key],
          ["EXPIRE", key, String(WINDOW_SECONDS), "NX"],
          ["TTL", key],
        ]),
        signal: AbortSignal.timeout(4000),
      });

      if (!res.ok) {
        return { allowed: false, serviceUnavailable: true, retryAfter: 60 };
      }

      const data = await res.json();
      const count = Number(data?.[0]?.result);
      const ttl = Number(data?.[2]?.result);
      if (!Number.isFinite(count)) {
        return { allowed: false, serviceUnavailable: true, retryAfter: 60 };
      }

      if (count > MAX_REQUESTS) {
        return {
          allowed: false,
          serviceUnavailable: false,
          retryAfter: ttl > 0 ? ttl : WINDOW_SECONDS,
        };
      }

      return { allowed: true, retryAfter: 0 };
    } catch {
      return { allowed: false, serviceUnavailable: true, retryAfter: 60 };
    }
  }

  const allowMemoryFallback =
    process.env.NODE_ENV !== "production" ||
    process.env.ALLOW_MEMORY_RATELIMIT === "true";

  if (!allowMemoryFallback) {
    return { allowed: false, serviceUnavailable: true, retryAfter: 60 };
  }

  return checkMemoryRateLimit(key);
}

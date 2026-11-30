import type { NextRequest } from "next/server";

/**
 * Best-effort client IP. `x-real-ip` is set by Vercel and most reverse proxies.
 * For `x-forwarded-for` we take the right-most entry (added by our own proxy),
 * since left-most entries are client-controlled and trivially spoofed.
 */
export function clientIp(req: Pick<NextRequest, "headers"> | { headers: Record<string, unknown> }) {
  const get = (name: string): string | null => {
    const h = req.headers as Headers | Record<string, unknown>;
    if (typeof (h as Headers).get === "function") return (h as Headers).get(name);
    const v = (h as Record<string, unknown>)[name];
    return Array.isArray(v) ? String(v[0]) : typeof v === "string" ? v : null;
  };
  const real = get("x-real-ip");
  if (real) return real.trim();
  const xff = get("x-forwarded-for");
  if (xff) {
    const parts = xff.split(",").map((p) => p.trim()).filter(Boolean);
    if (parts.length) return parts[parts.length - 1];
  }
  return "unknown";
}

/* ------------------------------------------------------------------------- */
/* Rate limiting                                                              */
/*                                                                            */
/* If UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN are set, counters are */
/* shared across all server instances (required on serverless/Vercel).        */
/* Otherwise falls back to a per-process in-memory limiter (fine for a single */
/* long-running server, weak on serverless).                                  */
/* ------------------------------------------------------------------------- */

const buckets = new Map<string, { count: number; reset: number }>();

function memoryLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  if (buckets.size > 10_000) {
    for (const [k, b] of buckets) if (b.reset < now) buckets.delete(k);
  }
  const b = buckets.get(key);
  if (!b || b.reset < now) {
    buckets.set(key, { count: 1, reset: now + windowMs });
    return true;
  }
  if (b.count >= limit) return false;
  b.count++;
  return true;
}

async function upstashLimit(key: string, limit: number, windowMs: number) {
  const url = process.env.UPSTASH_REDIS_REST_URL!;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN!;
  const res = await fetch(`${url}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify([
      ["INCR", `rl:${key}`],
      ["PEXPIRE", `rl:${key}`, String(windowMs), "NX"],
    ]),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Upstash ${res.status}`);
  const [incr] = (await res.json()) as [{ result: number }];
  return incr.result <= limit;
}

export async function rateLimit(key: string, limit = 5, windowMs = 60_000): Promise<boolean> {
  if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
    try {
      return await upstashLimit(key, limit, windowMs);
    } catch (e) {
      console.error("[rateLimit] shared store failed, using in-memory fallback", e);
    }
  }
  return memoryLimit(key, limit, windowMs);
}

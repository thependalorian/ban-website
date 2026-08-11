// Best-effort in-memory rate limiter (per serverless instance; resets on cold
// start). Good enough to blunt scripted abuse of public endpoints; swap for a
// shared store (Upstash/Redis) if traffic outgrows single-instance semantics.
const buckets = new Map<string, number[]>();

export function rateLimited(key: string, limit: number, windowMs = 60_000): boolean {
  const now = Date.now();
  const recent = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);
  recent.push(now);
  buckets.set(key, recent);
  return recent.length > limit;
}

// First hop of x-forwarded-for (set by Vercel), falling back to a stable key.
export function clientIp(request: Request): string {
  const fwd = request.headers.get("x-forwarded-for");
  return fwd ? fwd.split(",")[0].trim() : "unknown";
}

const buckets = new Map();

export function rateLimit(key, limit = 10, windowMs = 60_000) {
  const now = Date.now();
  const entry = buckets.get(key);

  if (!entry || now - entry.start >= windowMs) {
    buckets.set(key, { start: now, count: 1 });
    prune(now);
    return { ok: true, remaining: limit - 1 };
  }

  entry.count += 1;
  if (entry.count > limit) {
    return { ok: false, remaining: 0, retryAfter: Math.ceil((windowMs - (now - entry.start)) / 1000) };
  }
  return { ok: true, remaining: limit - entry.count };
}

function prune(now) {
  if (buckets.size < 5000) return;
  for (const [key, entry] of buckets) {
    if (now - entry.start > 120_000) buckets.delete(key);
  }
}

export function clientIp(request) {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown"
  );
}
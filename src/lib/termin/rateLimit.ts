// einfache Begrenzung je IP im Speicher (ein Server-Prozess). Die IP wird nur kurz im Speicher gehalten, nie gespeichert oder geloggt.
const buckets = new Map<string, number[]>();

/** nur für Tests */
export const clearRateLimits = () => buckets.clear();

export function rateLimited(key: string, max: number, windowMs: number, now = Date.now()): boolean {
  const list = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);
  list.push(now);
  buckets.set(key, list);
  if (buckets.size > 5000) for (const [k, v] of buckets) if (v.every((t) => now - t >= windowMs)) buckets.delete(k);
  return list.length > max;
}

export const clientIp = (req: Request) => (req.headers.get("x-forwarded-for") ?? "unknown").split(",")[0].trim();

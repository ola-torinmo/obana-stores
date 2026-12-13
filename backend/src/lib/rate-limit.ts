// Small in-memory rate limiter for public store routes.
// The storefront calls these routes from its own server, so every customer shares
// one IP address. Limits are therefore keyed on what the request is about (an
// email address, an order number) rather than on the IP alone.
const buckets = new Map<string, number[]>()

/** Records one attempt for `key` and says whether it is over `max` attempts within `windowMs`. */
export function overLimit(key: string, max: number, windowMs: number) {
  const now = Date.now()
  const recent = (buckets.get(key) ?? []).filter((t) => now - t < windowMs)
  recent.push(now)
  buckets.set(key, recent)
  if (buckets.size > 20000) buckets.clear()
  return recent.length > max
}

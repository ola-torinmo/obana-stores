/**
 * Tells the storefront to drop its cached Journal pages after an admin change.
 * Configure both:
 *   STOREFRONT_REVALIDATE_URL  e.g. https://www.theobanacompany.co.uk/api/revalidate
 *   REVALIDATE_SECRET          same value as the storefront's REVALIDATE_SECRET
 * If not configured, pages still update when their 60-second cache expires.
 * Never throws: a failed notification must not fail the admin save.
 */
export function notifyStorefront(): void {
  const url = process.env.STOREFRONT_REVALIDATE_URL
  const secret = process.env.REVALIDATE_SECRET
  if (!url || !secret) return
  const ctrl = new AbortController()
  const t = setTimeout(() => ctrl.abort(), 3000)
  fetch(url, { method: "POST", headers: { "x-revalidate-secret": secret }, signal: ctrl.signal })
    .catch(() => {})
    .finally(() => clearTimeout(t))
}

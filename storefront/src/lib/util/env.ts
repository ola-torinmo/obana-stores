const LIVE_SITE = "https://www.theobanacompany.co.uk"

// Used for canonical URLs, the sitemap and social links. The Vercel address
// serves the same site, but search engines should only be given the real one.
export const getBaseURL = () => {
  const url = process.env.NEXT_PUBLIC_BASE_URL || "https://localhost:8000"
  return /^https?:\/\/obana-stores\.vercel\.app\/?$/.test(url) ? LIVE_SITE : url
}

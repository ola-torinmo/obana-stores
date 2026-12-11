import type { MetadataRoute } from "next"
import { getBaseURL } from "@lib/util/env"

// Staging/previews set NEXT_PUBLIC_NOINDEX=true and are blocked entirely.
export default function robots(): MetadataRoute.Robots {
  if (process.env.NEXT_PUBLIC_NOINDEX === "true") {
    return { rules: [{ userAgent: "*", disallow: "/" }] }
  }
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: ["/*/checkout", "/*/account", "/*/cart", "/api/"] },
    ],
    sitemap: `${getBaseURL()}/sitemap.xml`,
  }
}

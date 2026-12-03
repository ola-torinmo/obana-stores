import { timingSafeEqual } from "crypto"
import { revalidateTag } from "next/cache"
import { NextRequest, NextResponse } from "next/server"

/**
 * POST /api/revalidate  (header: x-revalidate-secret)
 * Called by the backend after Journal changes so publishing, unpublishing and
 * deleting take effect immediately instead of after the cache expires.
 */
export async function POST(req: NextRequest) {
  const secret = process.env.REVALIDATE_SECRET ?? ""
  const given = req.headers.get("x-revalidate-secret") ?? ""
  const ok =
    secret.length >= 16 &&
    given.length === secret.length &&
    timingSafeEqual(new TextEncoder().encode(given), new TextEncoder().encode(secret))
  if (!ok) return NextResponse.json({ message: "Unauthorized" }, { status: 401 })

  revalidateTag("journal")
  revalidateTag("free-delivery")
  return NextResponse.json({ revalidated: true })
}

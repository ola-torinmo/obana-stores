import { MedusaRequest, MedusaResponse } from "@medusajs/framework"
import { MedusaError, Modules } from "@medusajs/framework/utils"
import { loadSettings, P2G_ENABLED, P2G_LIVE, P2GSettings, Preset, senderMissing } from "../../../../lib/parcel2go"

const str = (v: any, max = 120) => String(v ?? "").trim().slice(0, max)
const num = (v: any, max: number) => {
  const n = Number(v)
  return Number.isFinite(n) && n > 0 && n <= max ? Math.round(n * 100) / 100 : null
}

/** GET /admin/parcel2go/settings  sender address, box presets and label size */
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const { settings } = await loadSettings(req.scope)
  res.json({ enabled: P2G_ENABLED, sandbox: !P2G_LIVE, settings, missing: senderMissing(settings.sender) })
}

/** POST /admin/parcel2go/settings { settings } */
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const b = ((req.body ?? {}) as any).settings ?? {}
  const s = b.sender ?? {}
  const email = str(s.email, 200)
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) throw new MedusaError(MedusaError.Types.INVALID_DATA, "The sender email doesn't look right.")
  const presets: Preset[] = (Array.isArray(b.presets) ? b.presets : []).slice(0, 12).map((p: any) => ({
    name: str(p?.name, 40), weight: num(p?.weight, 30), length: num(p?.length, 200), width: num(p?.width, 200), height: num(p?.height, 200),
  })).filter((p: any) => p.name && p.weight && p.length && p.width && p.height)
  const next: P2GSettings = {
    sender: {
      name: str(s.name), company: str(s.company), email, phone: str(s.phone, 30),
      line1: str(s.line1), line2: str(s.line2), town: str(s.town, 60), county: str(s.county, 60),
      postcode: str(s.postcode, 12).toUpperCase(), country: "GB",
    },
    presets,
    label: b.label === "Label4X6" ? "Label4X6" : "A4",
    contents: str(b.contents, 60) || "Gifts",
  }
  const { store, settings: before } = await loadSettings(req.scope)
  if (!store) throw new MedusaError(MedusaError.Types.NOT_FOUND, "Store not found")
  if (!next.presets.length) next.presets = before.presets
  await req.scope.resolve(Modules.STORE).updateStores(store.id, { metadata: { ...(store.metadata ?? {}), parcel2go: next } })
  res.json({ settings: next, missing: senderMissing(next.sender) })
}

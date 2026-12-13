import { defineRouteConfig } from "@medusajs/admin-sdk"
import { EnvelopeSolid } from "@medusajs/icons"
import { Badge, Button, Container, Heading, Input, Label, Switch, Text, Textarea, toast, usePrompt } from "@medusajs/ui"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { api } from "../../lib/journal-api"

// The Emails page: change the wording of the emails customers receive, see it live,
// and send yourself a test. Built for someone who has never edited an email before.

type Copy = { subject: string; headline: string; message: string; button: string; show_note: boolean; note: string; help: string; enabled?: boolean }
type TextKey = Exclude<keyof Copy, "show_note" | "enabled">
type Tag = { tag: string; label: string; example: string; about: string }
type Email = { key: string; title: string; when: string; optional?: boolean; defaults: Copy; copy: Copy; edited: boolean; tags: Tag[] }
type Info = { emails: Email[]; limits: Record<TextKey, number>; sending: "live" | "local" | "off" }

const FIELDS: { key: TextKey; label: string; hint: string; long?: boolean }[] = [
  { key: "subject", label: "Subject line", hint: "What people see in their inbox before they open it." },
  { key: "headline", label: "Big headline", hint: "The large greeting at the top." },
  { key: "message", label: "Opening message", hint: "A sentence or two under the headline.", long: true },
  { key: "button", label: "Button text", hint: "The button takes them to their order." },
  { key: "help", label: "Help line", hint: "Near the bottom. Our email address is added after it automatically.", long: true },
]

const same = (a: Copy, b: Copy) => JSON.stringify(a) === JSON.stringify(b)

function Field({
  label, hint, value, limit, long, tokens, unknown = [], onChange,
}: {
  label: string; hint: string; value: string; limit: number; long?: boolean
  tokens: Tag[]; unknown?: string[]; onChange: (v: string) => void
}) {
  const ref = useRef<HTMLInputElement & HTMLTextAreaElement>(null)
  const insert = (token: string) => {
    const el = ref.current
    const at = el?.selectionStart ?? value.length
    const next = (value.slice(0, at) + token + value.slice(el?.selectionEnd ?? at)).slice(0, limit)
    onChange(next)
    requestAnimationFrame(() => {
      el?.focus()
      el?.setSelectionRange(at + token.length, at + token.length)
    })
  }
  const Box: any = long ? Textarea : Input
  return (
    <div className="flex flex-col gap-y-1.5">
      <div className="flex items-baseline justify-between gap-x-2">
        <Label weight="plus">{label}</Label>
        <Text size="xsmall" className={value.length > limit * 0.9 ? "text-ui-fg-error" : "text-ui-fg-muted"}>
          {value.length}/{limit}
        </Text>
      </div>
      <Text size="small" className="text-ui-fg-subtle">{hint}</Text>
      <Box ref={ref} value={value} maxLength={limit} rows={long ? 3 : undefined} aria-invalid={unknown.length > 0} onChange={(e: any) => onChange(e.target.value)} />
      {unknown.length > 0 && (
        <Text size="small" className="text-ui-fg-error" role="alert">
          {unknown.join(", ")} isn't a detail we can fill in for this email, so customers would see it exactly as typed. Use a button below instead.
        </Text>
      )}
      <div className="flex flex-wrap gap-1.5">
        {tokens.map((t) => (
          <button
            key={t.tag}
            type="button"
            title={`Adds ${t.tag}, shown as "${t.example}"`}
            onClick={() => insert(t.tag)}
            className="rounded-full border border-ui-border-base px-2.5 py-0.5 text-xs text-ui-fg-subtle hover:bg-ui-bg-base-hover"
          >
            + {t.label}
          </button>
        ))}
      </div>
    </div>
  )
}

const EmailsPage = () => {
  const [info, setInfo] = useState<Info | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [key, setKey] = useState("order_receipt")
  const [draft, setDraft] = useState<Copy | null>(null)
  const [preview, setPreview] = useState<{ html: string; subject: string; unknown?: Record<string, string[]> } | null>(null)
  const [device, setDevice] = useState<"phone" | "computer">("phone")
  const [saving, setSaving] = useState(false)
  const [testTo, setTestTo] = useState("")
  const [sending, setSending] = useState(false)
  const prompt = usePrompt()

  const email = info?.emails.find((e) => e.key === key) ?? null
  const dirty = !!email && !!draft && !same(email.copy, draft)

  const load = useCallback(async () => {
    try {
      const r = await api<Info>("/email-designer")
      setInfo(r)
      setError(null)
      return r
    } catch (e: any) {
      setError(e.message)
    }
  }, [])

  useEffect(() => {
    load()
    api<{ user: { email: string } }>("/users/me").then((r) => setTestTo((t) => t || r.user.email)).catch(() => {})
  }, [load])

  // Start each email from its saved wording
  useEffect(() => {
    if (email) setDraft({ ...email.copy })
  }, [email?.key, info])

  // Live preview, a moment after typing stops
  useEffect(() => {
    if (!draft) return
    const t = setTimeout(() => {
      api<{ html: string; subject: string; unknown: Record<string, string[]> }>(`/email-designer/${key}/preview`, { method: "POST", body: JSON.stringify({ copy: draft }) })
        .then(setPreview)
        .catch(() => {})
    }, 350)
    return () => clearTimeout(t)
  }, [draft, key])

  const switchTo = async (next: string) => {
    if (next === key) return
    if (dirty && !(await prompt({ title: "Leave without saving?", description: "Your changes to this email haven't been saved.", confirmText: "Leave", cancelText: "Stay" }))) return
    setPreview(null)
    setKey(next)
  }

  const save = async () => {
    if (!draft) return
    setSaving(true)
    try {
      await api(`/email-designer/${key}`, { method: "POST", body: JSON.stringify({ copy: draft }) })
      await load()
      toast.success("Saved", { description: "Customers get this wording from the next email." })
    } catch (e: any) {
      toast.error(e.message)
    } finally {
      setSaving(false)
    }
  }

  const reset = async () => {
    if (!(await prompt({ title: "Go back to the original wording?", description: "Your changes to this email will be replaced with the wording it started with.", confirmText: "Use original wording", cancelText: "Keep my wording" }))) return
    try {
      await api(`/email-designer/${key}`, { method: "POST", body: JSON.stringify({ reset: true }) })
      await load()
      toast.success("Back to the original wording")
    } catch (e: any) {
      toast.error(e.message)
    }
  }

  const sendTest = async () => {
    setSending(true)
    try {
      const r = await api<{ where: string }>(`/email-designer/${key}/test`, { method: "POST", body: JSON.stringify({ copy: draft, to: testTo }) })
      toast.success("Test sent", { description: r.where === "local" ? "Open MailHog to see it." : `Check ${testTo}.` })
    } catch (e: any) {
      toast.error(e.message)
    } finally {
      setSending(false)
    }
  }

  const tokens = useMemo(() => email?.tags ?? [], [email])
  const unknown = preview?.unknown ?? {}
  const hasUnknown = Object.keys(unknown).length > 0

  if (error) return <Container><Text className="text-ui-fg-error">{error}</Text></Container>
  if (!info || !email || !draft) return <Container><Text className="text-ui-fg-subtle">Loading emails…</Text></Container>

  const set = (k: keyof Copy, v: any) => setDraft((d) => (d ? { ...d, [k]: v } : d))

  return (
    <div className="flex flex-col gap-y-3 pb-24">
      <Container className="flex flex-col gap-y-1">
        <Heading level="h1">Emails</Heading>
        <Text className="text-ui-fg-subtle">
          Change what customers read in the emails we send them. The preview shows an example customer, Amara. Your changes are used from the next email onwards.
        </Text>
      </Container>

      {/* Which email */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {info.emails.map((e) => (
          <button
            key={e.key}
            type="button"
            onClick={() => switchTo(e.key)}
            aria-pressed={e.key === key}
            className={`rounded-lg border bg-ui-bg-base p-4 text-left shadow-elevation-card-rest transition-colors ${
              e.key === key ? "border-ui-fg-interactive ring-1 ring-ui-fg-interactive" : "border-transparent hover:bg-ui-bg-base-hover"
            }`}
          >
            <div className="flex items-center gap-x-2">
              <Text weight="plus">{e.title}</Text>
              {e.edited && <Badge size="2xsmall" color="blue">Your wording</Badge>}
              {e.optional && e.copy.enabled === false && <Badge size="2xsmall" color="grey">Off</Badge>}
            </div>
            <Text size="small" className="text-ui-fg-subtle">{e.when}</Text>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-3 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        {/* Wording */}
        <Container className="flex flex-col gap-y-6">
          <div>
            <Heading level="h2">Wording</Heading>
            <Text size="small" className="text-ui-fg-subtle">
              Leave a box empty to use the original wording.
            </Text>
          </div>

          {email?.optional && (
            <div className="flex items-center justify-between gap-x-3 rounded-lg bg-ui-bg-subtle p-4">
              <div>
                <Label weight="plus" htmlFor="send-email">Send this email</Label>
                <Text size="small" className="text-ui-fg-subtle">
                  {draft.enabled === false ? "Off: customers aren't emailed when their order is packed." : "On: customers are emailed once, when you tap Packed."}
                </Text>
              </div>
              <Switch id="send-email" checked={draft.enabled !== false} onCheckedChange={(v) => set("enabled", v)} />
            </div>
          )}

          <div className="rounded-lg border border-ui-border-base p-4">
            <Text size="small" weight="plus">Personal details you can add</Text>
            <Text size="small" className="text-ui-fg-subtle mb-3">
              These change for each customer. Tap a grey button under any box to add one, or type it with the curly brackets.
            </Text>
            <table className="w-full text-left">
              <thead>
                <tr className="text-ui-fg-muted">
                  <th className="pb-1 pr-3 text-xs font-normal">Type this</th>
                  <th className="pb-1 pr-3 text-xs font-normal">Customer sees</th>
                  <th className="pb-1 text-xs font-normal">Good to know</th>
                </tr>
              </thead>
              <tbody>
                {tokens.map((t) => (
                  <tr key={t.tag} className="border-t border-ui-border-base align-top">
                    <td className="py-2 pr-3"><code className="rounded bg-ui-bg-subtle px-1.5 py-0.5 text-xs">{t.tag}</code></td>
                    <td className="py-2 pr-3 text-sm">{t.example}</td>
                    <td className="py-2 text-xs text-ui-fg-subtle">{t.about}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {FIELDS.slice(0, 4).map((f) => (
            <Field key={f.key} {...f} value={draft[f.key]} limit={info.limits[f.key]} tokens={tokens} unknown={unknown[f.key]} onChange={(v) => set(f.key, v)} />
          ))}

          <div className="flex flex-col gap-y-3 rounded-lg bg-ui-bg-subtle p-4">
            <div className="flex items-center justify-between gap-x-3">
              <div>
                <Label weight="plus" htmlFor="show-note">Note from Jummie</Label>
                <Text size="small" className="text-ui-fg-subtle">A short personal thank-you with her photo.</Text>
              </div>
              <Switch id="show-note" checked={draft.show_note} onCheckedChange={(v) => set("show_note", v)} />
            </div>
            {draft.show_note && (
              <Field label="Jummie's words" hint="Written as Jummie. Her name is added underneath." value={draft.note} limit={info.limits.note} long tokens={tokens} unknown={unknown.note} onChange={(v) => set("note", v)} />
            )}
          </div>

          <Field {...FIELDS[4]} value={draft.help} limit={info.limits.help} tokens={tokens} unknown={unknown.help} onChange={(v) => set("help", v)} />

          <div className="flex flex-col gap-y-2 border-t border-ui-border-base pt-5">
            <Label weight="plus" htmlFor="test-to">Send yourself a test</Label>
            <Text size="small" className="text-ui-fg-subtle">
              {info.sending === "off"
                ? "Email sending isn't set up here, so tests can't be sent."
                : info.sending === "local"
                ? "This laptop sends tests to MailHog (localhost:8025), not a real inbox."
                : "Sends this email, with your unsaved changes and Amara's example details, to the address below."}
            </Text>
            <div className="flex gap-x-2">
              <Input id="test-to" type="email" value={testTo} onChange={(e) => setTestTo(e.target.value)} placeholder="you@example.com" />
              <Button variant="secondary" onClick={sendTest} isLoading={sending} disabled={info.sending === "off"}>Send test</Button>
            </div>
          </div>

          {email.edited && (
            <div>
              <Button variant="transparent" size="small" className="text-ui-fg-subtle" onClick={reset}>
                Go back to the original wording
              </Button>
            </div>
          )}
        </Container>

        {/* Preview */}
        <Container className="flex flex-col gap-y-3 xl:sticky xl:top-4 xl:self-start">
          <div className="flex items-center justify-between gap-x-3">
            <Heading level="h2">Preview</Heading>
            <div className="flex rounded-full bg-ui-bg-subtle p-0.5" role="group" aria-label="Preview size">
              {(["phone", "computer"] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDevice(d)}
                  aria-pressed={device === d}
                  className={`rounded-full px-3 py-1 text-xs capitalize ${device === d ? "bg-ui-bg-base shadow-elevation-card-rest text-ui-fg-base" : "text-ui-fg-subtle"}`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>
          <div className="rounded-lg border border-ui-border-base bg-ui-bg-subtle px-3 py-2">
            <Text size="xsmall" className="text-ui-fg-muted">Subject</Text>
            <Text size="small" weight="plus">{preview?.subject ?? "…"}</Text>
          </div>
          <div className="flex justify-center overflow-hidden rounded-lg bg-ui-bg-subtle p-3">
            {preview ? (
              <iframe
                title="Email preview"
                srcDoc={preview.html}
                sandbox=""
                className="h-[720px] rounded-md border border-ui-border-base bg-white"
                style={{ width: device === "phone" ? 390 : "100%", maxWidth: "100%" }}
              />
            ) : (
              <Text className="py-20 text-ui-fg-subtle">Loading preview…</Text>
            )}
          </div>
        </Container>
      </div>

      {/* Save bar */}
      {dirty && (
        <div className="fixed inset-x-0 bottom-0 z-50 flex justify-center p-3">
          <div className="flex w-full max-w-xl items-center justify-between gap-x-3 rounded-xl bg-ui-bg-base p-3 shadow-elevation-flyout">
            <Text size="small" weight="plus" className={hasUnknown ? "text-ui-fg-error" : ""}>
              {hasUnknown ? "Fix the details marked in red to save" : "You have unsaved changes"}
            </Text>
            <div className="flex gap-x-2">
              <Button variant="secondary" size="small" onClick={() => setDraft({ ...email.copy })}>Undo changes</Button>
              <Button size="small" onClick={save} isLoading={saving} disabled={hasUnknown}>Save</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export const config = defineRouteConfig({ label: "Emails", icon: EnvelopeSolid })

export default EmailsPage

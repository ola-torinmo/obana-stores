/**
 * Small, safe Markdown -> HTML renderer for the Journal (admin preview).
 * Same rules as backend/src/admin/lib/markdown.ts (admin preview): keep them in step.
 *
 * Safety: ALL text is HTML-escaped first, so authors can't inject markup.
 * Links and images only allow http(s) and site-relative URLs.
 *
 * Supports: ## / ### headings, paragraphs, **bold**, *italic*, [links](url),
 * ![images](url "optional caption"), - and 1. lists, > quotes.
 */
const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;")

const safeUrl = (u: string) => {
  const url = u.trim()
  if (url.startsWith("/") && !url.startsWith("//")) return url
  if (/^https?:\/\//i.test(url)) return url
  return null
}

function inline(text: string) {
  let s = esc(text)
  // images: ![alt](url "caption")
  s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+&quot;([^&]*)&quot;)?\)/g, (_m, alt, url, cap) => {
    const u = safeUrl(url.replace(/&amp;/g, "&"))
    if (!u) return ""
    return `<figure><img src="${esc(u)}" alt="${alt}" loading="lazy" />${cap ? `<figcaption>${cap}</figcaption>` : ""}</figure>`
  })
  // links
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_m, label, url) => {
    const u = safeUrl(url.replace(/&amp;/g, "&"))
    if (!u) return label
    const ext = /^https?:/i.test(u)
    return `<a href="${esc(u)}"${ext ? ' target="_blank" rel="noopener noreferrer"' : ""}>${label}</a>`
  })
  s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
  s = s.replace(/(^|[^*])\*([^*\s][^*]*)\*/g, "$1<em>$2</em>")
  return s
}

export function renderMarkdown(md: string): string {
  const lines = (md ?? "").replace(/\r\n/g, "\n").split("\n")
  const out: string[] = []
  let para: string[] = []
  let list: { type: "ul" | "ol"; items: string[] } | null = null
  let quote: string[] = []

  const flushPara = () => { if (para.length) { out.push(`<p>${inline(para.join(" "))}</p>`); para = [] } }
  const flushList = () => { if (list) { out.push(`<${list.type}>${list.items.map((i) => `<li>${inline(i)}</li>`).join("")}</${list.type}>`); list = null } }
  const flushQuote = () => { if (quote.length) { out.push(`<blockquote>${renderMarkdown(quote.join("\n"))}</blockquote>`); quote = [] } }
  const flushAll = () => { flushPara(); flushList(); flushQuote() }

  for (const raw of lines) {
    const line = raw.trimEnd()
    if (/^>\s?/.test(line)) { flushPara(); flushList(); quote.push(line.replace(/^>\s?/, "")); continue }
    flushQuote()
    if (!line.trim()) { flushPara(); flushList(); continue }
    const h = line.match(/^(#{2,3})\s+(.*)$/)
    if (h) { flushAll(); out.push(`<h${h[1].length}>${inline(h[2])}</h${h[1].length}>`); continue }
    const ul = line.match(/^\s*[-*]\s+(.*)$/)
    const ol = line.match(/^\s*\d+\.\s+(.*)$/)
    if (ul || ol) {
      flushPara()
      const type = ul ? "ul" : "ol"
      if (!list || list.type !== type) { flushList(); list = { type, items: [] } }
      list.items.push((ul ?? ol)![1])
      continue
    }
    flushList()
    para.push(line.trim())
  }
  flushAll()
  return out.join("\n")
}

/** Plain-text word count -> minutes at ~220 wpm. */
export const readingMinutes = (md: string) =>
  Math.max(1, Math.round(((md ?? "").replace(/[#*_>`\[\]()!-]/g, " ").match(/\S+/g) ?? []).length / 220))

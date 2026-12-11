"use client"

import { useState } from "react"

/** Plain share links (no third-party scripts or trackers). */
export default function ShareLinks({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState(false)
  const u = encodeURIComponent(url)
  const t = encodeURIComponent(title)
  const links = [
    { label: "WhatsApp", href: `https://wa.me/?text=${t}%20${u}` },
    { label: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${u}` },
    { label: "Pinterest", href: `https://pinterest.com/pin/create/button/?url=${u}&description=${t}` },
    { label: "Email", href: `mailto:?subject=${t}&body=${u}` },
  ]
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch {}
  }
  return (
    <div className="flex flex-wrap items-center gap-2" aria-label="Share this article">
      <span className="text-sm text-[#636363] mr-1">Share:</span>
      {links.map((l) => (
        <a
          key={l.label}
          href={l.href}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-full border border-grey-20 bg-white/70 px-4 py-2 text-sm text-[#101010] hover:border-obana-pink"
        >
          {l.label}
        </a>
      ))}
      <button
        type="button"
        onClick={copy}
        className="rounded-full border border-grey-20 bg-white/70 px-4 py-2 text-sm text-[#101010] hover:border-obana-pink"
        aria-live="polite"
      >
        {copied ? "Link copied" : "Copy link"}
      </button>
    </div>
  )
}

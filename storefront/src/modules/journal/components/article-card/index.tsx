import Image from "next/image"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import type { JournalArticle } from "@lib/data/journal"

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })

export default function ArticleCard({ article, large = false }: { article: JournalArticle; large?: boolean }) {
  return (
    <article className={`group flex h-full flex-col overflow-hidden rounded-[20px] bg-white/70 ${large ? "small:flex-row" : ""}`}>
      <LocalizedClientLink
        href={`/journal/${article.slug}`}
        className={`relative block bg-grey-5 ${large ? "aspect-[16/10] small:aspect-auto small:w-1/2 small:min-h-[340px]" : "aspect-[16/10]"}`}
        tabIndex={-1}
        aria-hidden="true"
      >
        {article.cover_image_url && (
          <Image
            src={article.cover_image_url}
            alt=""
            fill
            sizes={large ? "(max-width: 1024px) 100vw, 640px" : "(max-width: 1024px) 100vw, 420px"}
            className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
        )}
      </LocalizedClientLink>
      <div className={`flex flex-1 flex-col gap-3 p-6 ${large ? "small:p-10 small:justify-center" : ""}`}>
        {article.category && (
          <LocalizedClientLink
            href={`/journal/category/${article.category.handle}`}
            className="self-start text-xs font-semibold text-obana-pink-text hover:underline underline-offset-4"
          >
            {article.category.name}
          </LocalizedClientLink>
        )}
        <h3 className={`font-heading font-bold leading-snug text-[#101010] ${large ? "text-2xl small:text-[32px]" : "text-xl"}`}>
          <LocalizedClientLink href={`/journal/${article.slug}`} className="hover:underline underline-offset-4">
            {article.title}
          </LocalizedClientLink>
        </h3>
        {article.summary && (
          <p className={`text-[#636363] ${large ? "text-base" : "text-sm line-clamp-3"}`}>{article.summary}</p>
        )}
        <p className="mt-auto pt-2 text-xs text-[#636363]">
          {formatDate(article.published_at)} · {article.reading_minutes} min read
        </p>
      </div>
    </article>
  )
}

import { Metadata } from "next"
import { notFound } from "next/navigation"
import { listArticles, listJournalCategories } from "@lib/data/journal"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import ArticleCard from "@modules/journal/components/article-card"
import NewsletterSignup from "@modules/journal/components/newsletter-signup"

export const revalidate = 60
type Props = { params: Promise<{ handle: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { handle } = await params
  const cat = (await listJournalCategories()).find((c) => c.handle === handle)
  if (!cat) return { title: "The Obana Journal" }
  return {
    title: `${cat.name} | The Obana Journal`,
    description: cat.description ?? `${cat.name} articles from The Obana Journal.`,
  }
}

export default async function JournalCategoryPage({ params }: Props) {
  const { handle } = await params
  const cat = (await listJournalCategories()).find((c) => c.handle === handle)
  if (!cat) notFound()
  const { articles } = await listArticles({ category: handle, limit: 50 })

  return (
    <div className="content-container pb-20">
      <nav aria-label="Breadcrumb" className="pt-2 text-sm text-[#636363]">
        <LocalizedClientLink href="/journal" className="hover:underline">The Obana Journal</LocalizedClientLink> / {cat.name}
      </nav>
      <header className="pt-6 pb-8 max-w-3xl">
        <h1 className="font-heading font-bold text-[34px] small:text-[48px] leading-tight text-[#101010]">{cat.name}</h1>
        {cat.description && <p className="mt-3 text-base small:text-lg text-[#636363]">{cat.description}</p>}
      </header>
      {articles.length === 0 ? (
        <div className="rounded-[20px] bg-white/70 p-8">
          <p className="font-heading font-bold text-lg text-[#101010]">New articles are on their way</p>
          <p className="mt-2 text-sm text-[#636363]">
            In the meantime, <LocalizedClientLink href="/journal" className="text-obana-pink-text underline">browse all Journal articles</LocalizedClientLink>.
          </p>
        </div>
      ) : (
        <ul className="grid grid-cols-1 small:grid-cols-2 medium:grid-cols-3 gap-6">
          {articles.map((a) => <li key={a.id}><ArticleCard article={a} /></li>)}
        </ul>
      )}
      <div className="mt-16"><NewsletterSignup source={`journal-category:${handle}`} /></div>
    </div>
  )
}

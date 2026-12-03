import { Metadata } from "next"
import Image from "next/image"
import { notFound } from "next/navigation"
import { getAuthor } from "@lib/data/journal"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import ArticleCard from "@modules/journal/components/article-card"

export const revalidate = 60
type Props = { params: Promise<{ handle: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { handle } = await params
  const data = await getAuthor(handle)
  if (!data) return { title: "The Obana Journal" }
  return { title: `${data.author.name} | The Obana Journal`, description: data.author.bio ?? undefined }
}

export default async function AuthorPage({ params }: Props) {
  const { handle } = await params
  const data = await getAuthor(handle)
  if (!data) notFound()
  const { author, articles } = data

  return (
    <div className="content-container pb-20">
      <nav aria-label="Breadcrumb" className="pt-2 text-sm text-[#636363]">
        <LocalizedClientLink href="/journal" className="hover:underline">The Obana Journal</LocalizedClientLink> / {author.name}
      </nav>
      <header className="mt-8 flex flex-col small:flex-row gap-8 items-start rounded-[24px] bg-white/70 p-8">
        {author.avatar_url && (
          <div className="relative h-32 w-32 flex-shrink-0 overflow-hidden rounded-full bg-grey-5">
            <Image src={author.avatar_url} alt={author.name} fill sizes="128px" className="object-cover object-top" />
          </div>
        )}
        <div>
          <h1 className="font-heading font-bold text-[32px] leading-tight text-[#101010]">{author.name}</h1>
          {author.role && <p className="mt-1 text-sm font-semibold text-obana-pink-text">{author.role}</p>}
          {author.bio && <p className="mt-4 text-base text-[#636363] max-w-2xl">{author.bio}</p>}
        </div>
      </header>
      <h2 className="mt-12 font-heading font-bold text-2xl text-[#101010]">Articles</h2>
      {articles.length === 0 ? (
        <p className="mt-4 text-[#636363]">No published articles yet.</p>
      ) : (
        <ul className="mt-6 grid grid-cols-1 small:grid-cols-2 medium:grid-cols-3 gap-6">
          {articles.map((a) => <li key={a.id}><ArticleCard article={a} /></li>)}
        </ul>
      )}
    </div>
  )
}

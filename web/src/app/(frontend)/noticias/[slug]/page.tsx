import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Cover } from '@/components/cover'
import type { Game } from '@/payload-types'
import { asVisitor, currentUser, formatDate, payloadClient } from '@/lib/payload'

export const dynamic = 'force-dynamic'

export default async function NewsPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const user = await currentUser()
  const payload = await payloadClient()
  const n = (await payload.find({ collection: 'news', where: { slug: { equals: slug } }, limit: 1, depth: 1, ...asVisitor(user) })).docs[0]
  if (!n) notFound()
  const game = typeof n.game === 'object' ? (n.game as Game | null) : null

  return (
    <article className="mx-auto max-w-3xl space-y-6">
      <p className="kicker !text-gold">
        {n.category} · <span className="font-mono text-[12px] normal-case text-muted">{formatDate(n.publishedAt)}</span>
      </p>
      <h1 className="text-4xl leading-[1.05]" data-testid="news-title">{n.title}</h1>
      {n.category === 'analisis' && typeof n.score === 'number' && (
        <p className="inline-block rounded-[10px] border border-cyan px-4 py-2 font-mono text-2xl text-cyan" data-testid="news-score">
          Nota: {n.score.toFixed(1)}/10
        </p>
      )}
      {n.cover && (
        <div className="card relative aspect-video overflow-hidden">
          <Cover cover={n.cover} title={n.title} sizes="(min-width: 768px) 768px, 100vw" described preload />
        </div>
      )}
      <p className="text-[17px] leading-[26px] text-muted">{n.excerpt}</p>
      <div className="whitespace-pre-line text-[17px] leading-[26px]">{n.body}</div>
      {game?._status === 'published' && (
        <p className="font-mono text-[12px] text-muted">
          Juego: <Link href={`/juegos/${game.slug}`} className="text-cyan">{game.title}</Link>
        </p>
      )}
    </article>
  )
}

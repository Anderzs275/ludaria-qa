import Link from 'next/link'
import { Cover } from '@/components/cover'
import type { Game, Guide } from '@/payload-types'
import { asVisitor, currentUser, formatDate, payloadClient } from '@/lib/payload'

export const dynamic = 'force-dynamic'

const countSteps = (g: Guide) => (g.chapters ?? []).reduce((n, c) => n + (c.steps?.length ?? 0), 0)
const countMissables = (g: Guide) =>
  (g.chapters ?? []).reduce((n, c) => n + (c.steps ?? []).filter((s) => s.isMissable).length, 0)

export default async function HomePage() {
  const user = await currentUser()
  const payload = await payloadClient()
  const opts = asVisitor(user)

  const guides = (
    await payload.find({ collection: 'guides', ...opts, depth: 2, limit: 12, sort: '-updatedAt' })
  ).docs.filter((g) => typeof g.game === 'object' && (g.game as Game)?._status === 'published')
  const news = (await payload.find({ collection: 'news', ...opts, depth: 1, limit: 6, sort: '-publishedAt' })).docs
  const featured = guides.find((g) => g.featured) ?? guides[0]

  return (
    <div className="space-y-14">
      {featured && (
        <section className="card relative flex items-end overflow-hidden p-8 md:min-h-[460px] md:p-12" data-testid="featured-guide">
          <Cover cover={(featured.game as Game).cover} title={(featured.game as Game).title} sizes="(min-width: 1440px) 1344px, 100vw" preload />
          <div className="absolute inset-0 bg-canvas/60 md:bg-transparent md:bg-gradient-to-r md:from-canvas md:via-canvas/65 md:to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-canvas/90 to-transparent md:from-canvas/50 md:to-50%" />
          <div className="relative max-w-3xl space-y-4">
            <div className="flex flex-wrap gap-2">
              <span className="tag !border-cyan !text-cyan">Guía destacada · 100%</span>
              <span className="badge-gold">🏆 {(featured.game as Game).title}</span>
            </div>
            <h1 className="text-4xl leading-[1.05] md:text-[56px] md:leading-[60px]">{featured.title}</h1>
            <p className="text-[17px] leading-[26px] text-ink/85">{featured.summary}</p>
            <div className="flex flex-wrap items-center gap-3">
              <Link href={`/guias/${featured.slug}`} className="btn btn-primary">
                Acceder a la guía →
              </Link>
              <span className="tag">{countSteps(featured)} pasos</span>
              {countMissables(featured) > 0 && (
                <span className="badge-hazard">⚠ {countMissables(featured)} perdible{countMissables(featured) === 1 ? "" : "s"}</span>
              )}
            </div>
          </div>
        </section>
      )}

      <section id="guias" className="space-y-5">
        <div>
          <p className="kicker">Recorridos verificados</p>
          <h2 className="text-[32px] leading-9">Guías maestras paso a paso</h2>
        </div>
        {guides.length === 0 ? (
          <p className="text-muted">Aún no hay guías publicadas.</p>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {guides.map((g) => (
              <Link key={g.id} href={`/guias/${g.slug}`} className="card card-link flex flex-col overflow-hidden" data-testid="guide-card">
                <div className="relative aspect-video border-b border-line">
                  <Cover cover={(g.game as Game).cover} title={(g.game as Game).title} sizes="(min-width: 1024px) 440px, (min-width: 768px) 50vw, 100vw" />
                </div>
                <div className="flex flex-1 flex-col gap-3 p-5">
                  <div className="flex flex-wrap gap-2">
                    <span className="tag">{(g.game as Game).title}</span>
                    {countMissables(g) > 0 && <span className="badge-hazard">⚠ {countMissables(g)} perdible{countMissables(g) === 1 ? "" : "s"}</span>}
                  </div>
                  <h3 className="text-2xl leading-7">{g.title}</h3>
                  <p className="line-clamp-2 text-[13px] text-muted">{g.summary}</p>
                  <p className="mt-auto font-mono text-[12px] text-faint">
                    {countSteps(g)} pasos · {(g.chapters ?? []).length} capítulos · act. {formatDate(g.updatedAt)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section id="noticias" className="space-y-5">
        <div>
          <p className="kicker">Actualidad y mecánicas</p>
          <h2 className="text-[32px] leading-9">Noticias y análisis</h2>
        </div>
        {news.length === 0 ? (
          <p className="text-muted">Aún no hay noticias publicadas.</p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {news.map((n) => (
              <Link key={n.id} href={`/noticias/${n.slug}`} className="card card-link flex flex-col overflow-hidden sm:flex-row" data-testid="news-card">
                <div className="relative aspect-video shrink-0 sm:aspect-auto sm:min-h-[140px] sm:w-[200px]">
                  <Cover cover={n.cover} title={n.title} sizes="(min-width: 640px) 250px, 100vw" />
                </div>
                <div className="flex flex-col gap-2 p-5">
                  <p className="kicker !text-gold">
                    {n.category} · <span className="font-mono text-[12px] normal-case text-muted">{formatDate(n.publishedAt)}</span>
                  </p>
                  <h3 className="text-xl leading-6">{n.title}</h3>
                  <p className="line-clamp-2 text-[13px] text-muted">{n.excerpt}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

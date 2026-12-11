import Link from 'next/link'
import type { Game } from '@/payload-types'
import { asVisitor, currentUser, payloadClient } from '@/lib/payload'
import { normalize } from '@/lib/text'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Buscar' }

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = '' } = await searchParams
  const raw = String(q).trim().slice(0, 100) // D-21: máximo 100
  const term = normalize(raw)

  let results: { label: string; items: { href: string; title: string; sub?: string | null }[] }[] = []
  if (term.length >= 2) {
    const user = await currentUser()
    const payload = await payloadClient()
    const opts = { ...asVisitor(user), depth: 1, limit: 20 }
    const where = { searchText: { contains: term } }
    const [games, guides, news] = await Promise.all([
      payload.find({ collection: 'games', where, ...opts }),
      payload.find({ collection: 'guides', where, ...opts }),
      payload.find({ collection: 'news', where, ...opts }),
    ])
    results = [
      { label: 'Juegos', items: games.docs.map((g) => ({ href: `/juegos/${g.slug}`, title: g.title, sub: g.developer })) },
      {
        label: 'Guías',
        items: guides.docs
          .filter((g) => typeof g.game === 'object' && (g.game as Game)?._status === 'published')
          .map((g) => ({ href: `/guias/${g.slug}`, title: g.title, sub: (g.game as Game).title })),
      },
      { label: 'Noticias', items: news.docs.map((n) => ({ href: `/noticias/${n.slug}`, title: n.title, sub: n.category })) },
    ]
  }
  const total = results.reduce((n, r) => n + r.items.length, 0)

  return (
    <div className="space-y-8">
      <header>
        <p className="kicker">Búsqueda</p>
        <h1 className="text-[32px] leading-9">
          Resultados para <span className="text-cyan" data-testid="search-term">«{raw}»</span>
        </h1>
      </header>

      {term.length < 2 ? (
        <p className="card p-5 text-muted" data-testid="search-hint">Escribe al menos 2 caracteres</p>
      ) : total === 0 ? (
        <p className="card p-5 text-muted" data-testid="search-empty">No encontramos resultados para «{raw}»</p>
      ) : (
        results
          .filter((r) => r.items.length > 0)
          .map((r) => (
            <section key={r.label} className="space-y-3" data-testid={`results-${r.label.toLowerCase()}`}>
              <h2 className="text-2xl">{r.label} <span className="font-mono text-[14px] text-muted">({r.items.length})</span></h2>
              <ul className="grid gap-3 md:grid-cols-2">
                {r.items.map((i) => (
                  <li key={i.href}>
                    <Link href={i.href} className="card card-link block p-4" data-testid="search-result">
                      <p className="font-display text-xl font-semibold uppercase">{i.title}</p>
                      {i.sub && <p className="text-[13px] text-muted">{i.sub}</p>}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))
      )}
    </div>
  )
}

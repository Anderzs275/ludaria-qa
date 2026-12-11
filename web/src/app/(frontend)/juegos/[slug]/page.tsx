import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Media } from '@/payload-types'
import { asVisitor, currentUser, formatDate, payloadClient } from '@/lib/payload'

export const dynamic = 'force-dynamic'

const TROPHY_ICON: Record<string, string> = { platino: '💠', oro: '🥇', plata: '🥈', bronce: '🥉' }

export default async function GamePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const user = await currentUser()
  const payload = await payloadClient()
  const opts = asVisitor(user)

  const game = (await payload.find({ collection: 'games', where: { slug: { equals: slug } }, limit: 1, depth: 1, ...opts })).docs[0]
  if (!game) notFound()

  const guides = (
    await payload.find({ collection: 'guides', where: { game: { equals: game.id } }, sort: '-updatedAt', depth: 0, limit: 50, ...opts })
  ).docs
  const cover = typeof game.cover === 'object' ? (game.cover as Media | null) : null
  const trophies = game.trophies ?? []

  return (
    <div className="space-y-12">
      <section className="grid gap-8 md:grid-cols-[200px_1fr]">
        <div className="card flex aspect-[3/4] items-center justify-center overflow-hidden">
          {cover?.url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={cover.url} alt={cover.alt} className="h-full w-full object-cover" />
          ) : (
            <span className="font-display text-5xl text-faint">{game.title.slice(0, 2).toUpperCase()}</span>
          )}
        </div>
        <div className="space-y-4">
          <p className="kicker">{(game.genres ?? []).join(' · ')}</p>
          <h1 className="text-4xl leading-[1.05] md:text-[56px] md:leading-[60px]" data-testid="game-title">{game.title}</h1>
          <p className="max-w-3xl text-muted">{game.summary}</p>
          <div className="flex flex-wrap gap-2">
            <span className="tag">Lanzamiento: {formatDate(game.releaseDate)}</span>
            <span className="badge-gold">🏆 {trophies.length} trofeos</span>
          </div>
        </div>
      </section>

      <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
        <div className="space-y-10">
          <section className="space-y-4" data-testid="trophies">
            <h2 className="text-[32px] leading-9">Trofeos</h2>
            {trophies.length === 0 ? (
              <p className="card p-5 text-muted">Este juego aún no tiene trofeos registrados.</p>
            ) : (
              trophies.map((t) => (
                <div key={t.id} className="card flex items-center justify-between gap-4 p-4" data-testid="trophy">
                  <div>
                    <p className="font-display text-xl font-semibold uppercase">
                      {TROPHY_ICON[t.type] ?? '🏆'} {t.name}{' '}
                      <span className="badge-gold ml-1 !text-[11px]">{t.type}</span>
                    </p>
                    <p className="text-[13px] text-muted">{t.description}</p>
                  </div>
                  {typeof t.rarity === 'number' && (
                    <p className="whitespace-nowrap font-mono text-[14px] font-semibold text-gold" data-testid="trophy-rarity">
                      {t.rarity.toFixed(1)}% de jugadores
                    </p>
                  )}
                </div>
              ))
            )}
          </section>

          <section className="space-y-4" data-testid="game-guides">
            <h2 className="text-[32px] leading-9">Guías</h2>
            {guides.length === 0 ? (
              <p className="card p-5 text-muted">Aún no hay guías para este juego.</p>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {guides.map((g) => (
                  <Link key={g.id} href={`/guias/${g.slug}`} className="card card-link p-5" data-testid="game-guide">
                    <p className="kicker">Guía · paso a paso</p>
                    <h3 className="text-2xl leading-7">{g.title}</h3>
                    <p className="mt-2 line-clamp-2 text-[13px] text-muted">{g.summary}</p>
                  </Link>
                ))}
              </div>
            )}
          </section>
        </div>

        <aside className="card h-fit p-5" data-testid="game-sheet">
          <h2 className="mb-4 text-2xl">Ficha técnica</h2>
          <dl className="space-y-3 text-[13px]">
            {[
              ['Desarrollador', game.developer],
              ['Editor', game.publisher],
              ['Plataformas', (game.platforms ?? []).join(', ')],
              ['Dificultad', typeof game.difficulty === 'number' ? `${game.difficulty.toFixed(1)}/10` : null],
              ['Tiempo al 100 %', game.hoursTo100 ? `${game.hoursTo100} horas` : null],
            ].map(([k, v]) => (
              <div key={k as string} className="flex justify-between gap-4 border-b border-line pb-2">
                <dt className="font-display font-bold uppercase text-muted">{k}</dt>
                <dd className="text-right">{v || '—'}</dd>
              </div>
            ))}
          </dl>
        </aside>
      </div>
    </div>
  )
}

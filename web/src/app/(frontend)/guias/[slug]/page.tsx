import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Cover } from '@/components/cover'
import type { Game } from '@/payload-types'
import { asVisitor, currentUser, formatDate, payloadClient } from '@/lib/payload'
import { GuideProgress, ProgressPanel, StepCheck } from './progress'

export const dynamic = 'force-dynamic'

export default async function GuidePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ cap?: string }>
}) {
  const { slug } = await params
  const { cap } = await searchParams
  const user = await currentUser()
  const payload = await payloadClient()

  const guide = (
    await payload.find({ collection: 'guides', where: { slug: { equals: slug } }, depth: 2, limit: 1, ...asVisitor(user) })
  ).docs[0]
  // D-23: borrador, inexistente o juego no publicado → 404
  const game = guide?.game as Game | undefined
  if (!guide || typeof game !== 'object' || (game._status !== 'published' && !['admin', 'editor'].includes(user?.role ?? ''))) {
    notFound()
  }

  const chapters = guide.chapters ?? []
  const allStepIds = chapters.flatMap((c) => (c.steps ?? []).map((s) => String(s.id)))
  const idx = Math.min(Math.max(Number.parseInt(cap ?? '1', 10) || 1, 1), Math.max(chapters.length, 1)) - 1
  const chapter = chapters[idx]

  let completed: string[] = []
  if (user) {
    const p = await payload.find({
      collection: 'progress',
      where: { and: [{ user: { equals: user.id } }, { guide: { equals: guide.id } }] },
      limit: 1,
      depth: 0,
      overrideAccess: false,
      user,
    })
    completed = ((p.docs[0]?.completedSteps as string[]) ?? []).filter((s) => allStepIds.includes(s))
  }

  return (
    <GuideProgress guideId={guide.id} slug={guide.slug!} loggedIn={Boolean(user)} allStepIds={allStepIds} initial={completed}>
      <nav className="mb-6 font-mono text-[12px] uppercase text-muted">
        <Link href="/" className="hover:text-cyan">Inicio</Link> / <Link href={`/juegos/${game.slug}`} className="hover:text-cyan">{game.title}</Link> /{' '}
        <span className="text-cyan">Guía del 100%</span>
      </nav>

      <header className="mb-10 space-y-4 border-b border-line pb-8">
        {game.cover && (
          <div className="card relative mb-6 h-[180px] overflow-hidden md:h-[260px]">
            <Cover cover={game.cover} title={game.title} sizes="(min-width: 1440px) 1344px, 100vw" preload />
          </div>
        )}
        <div className="flex flex-wrap gap-2">
          <span className="tag !border-cyan !text-cyan">Guía oficial 100%</span>
          <span className="tag">Actualizado: {formatDate(guide.updatedAt)}</span>
          {guide.author && <span className="tag">Por {guide.author}</span>}
        </div>
        <h1 className="text-4xl leading-[1.05] md:text-[56px] md:leading-[60px]" data-testid="guide-title">
          {guide.title}
        </h1>
        <p className="max-w-3xl text-[17px] leading-[26px] text-muted" data-testid="guide-summary">{guide.summary}</p>
        <p className="font-mono text-[12px] text-muted">
          Juego: <Link href={`/juegos/${game.slug}`} className="text-cyan">{game.title}</Link>
        </p>
      </header>

      <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
        <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
          <ProgressPanel />
          <div className="card p-4" data-testid="guide-index">
            <p className="label">Índice de ruta · {chapters.length} secciones</p>
            <ol className="mt-2 space-y-1">
              {chapters.map((c, i) => {
                const missables = (c.steps ?? []).filter((s) => s.isMissable).length
                return (
                  <li key={c.id}>
                    <Link
                      href={`/guias/${guide.slug}?cap=${i + 1}`}
                      className={`flex items-center justify-between rounded-[6px] px-2 py-1.5 text-[13px] ${i === idx ? 'border-l-2 border-cyan bg-raised text-ink' : 'text-muted hover:text-ink'}`}
                      data-testid="index-item"
                    >
                      <span>{String(i + 1).padStart(2, '0')}. {c.title}</span>
                      <span className="flex items-center gap-2 font-mono text-[12px]">
                        {missables > 0 && <span className="text-hazard" data-testid="index-missables">{missables} perdible{missables > 1 ? 's' : ''}</span>}
                        <span className="text-cyan">{c.steps?.length ?? 0} pasos</span>
                      </span>
                    </Link>
                  </li>
                )
              })}
            </ol>
          </div>
        </aside>

        <section className="space-y-8">
          {!chapter ? (
            <p className="card p-6 text-muted">Esta guía aún no tiene capítulos.</p>
          ) : (
            <>
              <div>
                <p className="kicker">Capítulo {String(idx + 1).padStart(2, '0')}</p>
                <h2 className="text-[32px] leading-9" data-testid="chapter-title">{chapter.title}</h2>
              </div>
              {(chapter.steps ?? []).length === 0 && <p className="card p-6 text-muted">Este capítulo aún no tiene pasos.</p>}
              {(chapter.steps ?? []).map((s, i) => (
                <article
                  key={s.id}
                  className={`card p-6 ${s.isMissable ? 'border-l-4 !border-l-hazard' : ''}`}
                  data-testid="step"
                  data-step-id={s.id}
                >
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-2">
                      {s.isMissable && <span className="badge-hazard" data-testid="missable-badge">⚠ Perdible</span>}
                      {s.trophy && <span className="badge-gold">🏆 {s.trophy}</span>}
                      {s.markerType && <span className="tag">{s.markerType}</span>}
                    </div>
                    <StepCheck stepId={String(s.id)} />
                  </div>
                  <h3 className="mb-3 text-2xl leading-7">
                    <span className="text-cyan">Paso {i + 1}:</span> {s.title}
                  </h3>
                  {s.isMissable && (
                    <div className="mb-4 rounded-[10px] border border-hazard bg-hazard/10 p-4" role="alert" data-testid="missable-alert">
                      <p className="font-display text-[15px] font-bold uppercase text-hazard">¡Alerta perdible!</p>
                      <p className="text-[13px]">{s.missableWarning}</p>
                    </div>
                  )}
                  <p className="whitespace-pre-line text-ink" data-testid="step-description">{s.description}</p>
                  {(s.prerequisite || s.reward) && (
                    <div className="mt-4 grid gap-3 md:grid-cols-2">
                      {s.prerequisite && (
                        <div className="rounded-[6px] border border-line p-3 text-[13px]">
                          <p className="label">Requisito previo</p>
                          {s.prerequisite}
                        </div>
                      )}
                      {s.reward && (
                        <div className="rounded-[6px] border border-line p-3 text-[13px]">
                          <p className="label !text-gold">Recompensa</p>
                          {s.reward}
                        </div>
                      )}
                    </div>
                  )}
                </article>
              ))}
              <div className="flex justify-between border-t border-line pt-6">
                {idx > 0 ? (
                  <Link href={`/guias/${guide.slug}?cap=${idx}`} className="btn btn-secondary" data-testid="prev-chapter">
                    ← Capítulo previo: {chapters[idx - 1].title}
                  </Link>
                ) : (
                  <span />
                )}
                {idx < chapters.length - 1 && (
                  <Link href={`/guias/${guide.slug}?cap=${idx + 2}`} className="btn btn-primary" data-testid="next-chapter">
                    Siguiente: {chapters[idx + 1].title} →
                  </Link>
                )}
              </div>
            </>
          )}
        </section>
      </div>
    </GuideProgress>
  )
}

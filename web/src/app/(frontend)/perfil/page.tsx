import Link from 'next/link'
import { redirect } from 'next/navigation'
import type { Game, Guide } from '@/payload-types'
import { currentUser, formatDate, payloadClient } from '@/lib/payload'
import { progressPercent } from '@/lib/text'
import { LogoutButton } from './logout'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Mi perfil' }

export default async function ProfilePage() {
  const user = await currentUser()
  if (!user) redirect('/login?next=/perfil')
  const payload = await payloadClient()
  const progress = await payload.find({
    collection: 'progress',
    where: { user: { equals: user.id } },
    depth: 2,
    limit: 50,
    sort: '-updatedAt',
    overrideAccess: false,
    user,
  })

  const rows = progress.docs
    .filter((p) => typeof p.guide === 'object' && (p.guide as Guide)?._status === 'published')
    .map((p) => {
      const g = p.guide as Guide
      const ids = (g.chapters ?? []).flatMap((c) => (c.steps ?? []).map((s) => String(s.id)))
      const done = ((p.completedSteps as string[]) ?? []).filter((s) => ids.includes(s)).length
      return { g, done, total: ids.length, pct: progressPercent(done, ids.length), updatedAt: p.updatedAt }
    })

  return (
    <div className="space-y-10">
      <section className="card flex flex-wrap items-center justify-between gap-6 p-6">
        <div>
          <h1 className="text-5xl" data-testid="profile-username">{user.username}</h1>
          <p className="font-mono text-[12px] text-muted">
            {user.email} · Rol: <span className="text-gold">{user.role}</span> · Miembro desde {formatDate(user.createdAt)}
          </p>
        </div>
        <div className="flex gap-3">
          {['admin', 'editor'].includes(user.role) && (
            <a href="/admin" className="btn btn-secondary">Panel editorial</a>
          )}
          <LogoutButton />
        </div>
      </section>

      <section className="space-y-4" data-testid="profile-progress">
        <h2 className="text-[32px] leading-9">Guías en progreso ({rows.length})</h2>
        {rows.length === 0 ? (
          <p className="card p-5 text-muted">
            Aún no marcaste pasos en ninguna guía. <Link href="/#guias" className="text-cyan">Explora las guías</Link>.
          </p>
        ) : (
          rows.map((r) => (
            <Link key={r.g.id} href={`/guias/${r.g.slug}`} className="card card-link flex items-center justify-between gap-6 p-5" data-testid="profile-guide">
              <div>
                <p className="kicker">{typeof r.g.game === 'object' ? (r.g.game as Game).title : ''}</p>
                <p className="font-display text-xl font-semibold uppercase">{r.g.title}</p>
                <p className="font-mono text-[12px] text-muted">{r.done}/{r.total} pasos</p>
              </div>
              <div className="w-48">
                <p className="text-right font-mono text-[14px] font-semibold text-cyan">{r.pct}% completado</p>
                <div className="track mt-2"><span style={{ width: `${r.pct}%` }} /></div>
              </div>
            </Link>
          ))
        )}
      </section>
    </div>
  )
}

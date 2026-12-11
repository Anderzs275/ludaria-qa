'use client'

import { createContext, useContext, useState } from 'react'
import { useRouter } from 'next/navigation'
import { progressPercent } from '@/lib/text'

type Ctx = {
  done: Set<string>
  total: number
  pending: Set<string>
  error: string | null
  toggle: (stepId: string) => void
}

const ProgressCtx = createContext<Ctx | null>(null)

export function GuideProgress({
  guideId,
  slug,
  loggedIn,
  allStepIds,
  initial,
  children,
}: {
  guideId: number | string
  slug: string
  loggedIn: boolean
  allStepIds: string[]
  initial: string[]
  children: React.ReactNode
}) {
  const router = useRouter()
  const [done, setDone] = useState(() => new Set(initial))
  const [pending, setPending] = useState(() => new Set<string>())
  const [error, setError] = useState<string | null>(null)

  const toggle = async (stepId: string) => {
    // D-14: sin sesión se pide iniciar sesión y se vuelve a la guía
    if (!loggedIn) {
      router.push(`/login?next=${encodeURIComponent(`/guias/${slug}`)}`)
      return
    }
    if (pending.has(stepId)) return // evita doble envío del mismo paso
    const completed = !done.has(stepId)
    const before = new Set(done)
    setError(null)
    setPending((p) => new Set(p).add(stepId))
    setDone((d) => {
      const n = new Set(d)
      if (completed) n.add(stepId)
      else n.delete(stepId)
      return n
    })
    try {
      const res = await fetch('/api/progress/toggle', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ guide: guideId, stepId, completed }),
      })
      if (res.status === 401) {
        router.push(`/login?next=${encodeURIComponent(`/guias/${slug}`)}`)
        throw new Error('401')
      }
      if (!res.ok) throw new Error(String(res.status))
      const body = (await res.json()) as { completedSteps: string[] }
      setDone(new Set(body.completedSteps.filter((s) => allStepIds.includes(s))))
    } catch {
      // D-10: si falla, la casilla vuelve a su estado y se avisa
      setDone(before)
      setError('No se pudo guardar tu progreso')
    } finally {
      setPending((p) => {
        const n = new Set(p)
        n.delete(stepId)
        return n
      })
    }
  }

  return (
    <ProgressCtx.Provider value={{ done, total: allStepIds.length, pending, error, toggle }}>
      {children}
    </ProgressCtx.Provider>
  )
}

export function ProgressPanel() {
  const ctx = useContext(ProgressCtx)!
  const pct = progressPercent(ctx.done.size, ctx.total)
  return (
    <div className="card p-4" data-testid="progress-panel">
      <div className="flex items-center justify-between">
        <p className="label !mb-0">Tu progreso</p>
        <span className="font-mono text-[14px] font-semibold text-cyan" data-testid="progress-percent">
          {pct}%
        </span>
      </div>
      <div className="track mt-3" aria-label={`Progreso ${pct}%`}>
        <span style={{ width: `${pct}%` }} />
      </div>
      <p className="mt-2 font-mono text-[12px] text-muted" data-testid="progress-count">
        {ctx.done.size}/{ctx.total} pasos
      </p>
      {ctx.error && (
        <p className="mt-2 text-[13px] text-hazard" role="alert" data-testid="progress-error">
          {ctx.error}
        </p>
      )}
    </div>
  )
}

export function StepCheck({ stepId }: { stepId: string }) {
  const ctx = useContext(ProgressCtx)!
  const checked = ctx.done.has(stepId)
  return (
    <label className="flex cursor-pointer items-center gap-2 font-display text-[13px] font-bold uppercase tracking-[0.06em] text-muted">
      <input
        type="checkbox"
        checked={checked}
        onChange={() => ctx.toggle(stepId)}
        className="h-4 w-4 accent-[#1ed5f2]"
        data-testid="step-checkbox"
      />
      Completado
    </label>
  )
}

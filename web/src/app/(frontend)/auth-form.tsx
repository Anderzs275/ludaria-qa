'use client'

import { useState } from 'react'

type Errors = Record<string, string>

const readErrors = async (res: Response): Promise<{ general?: string; fields: Errors }> => {
  const body = await res.json().catch(() => ({}))
  const fields: Errors = {}
  let general: string | undefined
  for (const e of body?.errors ?? []) {
    for (const f of e?.data?.errors ?? []) fields[f.path] = f.message
    if (!e?.data?.errors?.length) general = e?.message
  }
  return { general, fields }
}

export function AuthForm({ mode, next }: { mode: 'login' | 'register'; next: string }) {
  const [errors, setErrors] = useState<Errors>({})
  const [general, setGeneral] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setBusy(true)
    setErrors({})
    setGeneral(null)
    const f = new FormData(e.currentTarget)
    const email = String(f.get('email') ?? '')
    const password = String(f.get('password') ?? '')
    try {
      if (mode === 'register') {
        const res = await fetch('/api/users', {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: String(f.get('username') ?? ''), email, password }),
        })
        if (!res.ok) {
          const r = await readErrors(res)
          setErrors(r.fields)
          setGeneral(r.general ?? (Object.keys(r.fields).length ? null : 'No se pudo crear la cuenta'))
          return
        }
      }
      const res = await fetch('/api/users/login', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      if (!res.ok) {
        // D-05: mensaje genérico
        setGeneral('Correo o contraseña incorrectos')
        return
      }
      window.location.assign(next)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={onSubmit} className="card space-y-4 p-6" noValidate data-testid={`${mode}-form`}>
      {mode === 'register' && (
        <div>
          <label className="label" htmlFor="username">Nombre de usuario</label>
          <input id="username" name="username" className="input" autoComplete="username" required />
          {errors.username && <p className="mt-1 text-[13px] text-hazard" data-testid="error-username">{errors.username}</p>}
        </div>
      )}
      <div>
        <label className="label" htmlFor="email">Correo</label>
        <input id="email" name="email" type="email" className="input" autoComplete="email" required />
        {errors.email && <p className="mt-1 text-[13px] text-hazard" data-testid="error-email">{errors.email}</p>}
      </div>
      <div>
        <label className="label" htmlFor="password">Contraseña</label>
        <input
          id="password"
          name="password"
          type="password"
          className="input"
          autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
          required
        />
        {errors.password && <p className="mt-1 text-[13px] text-hazard" data-testid="error-password">{errors.password}</p>}
        {mode === 'register' && <p className="mt-1 text-[12px] text-faint">8 a 128 caracteres, con al menos una letra y un número.</p>}
      </div>
      {general && (
        <p className="rounded-[6px] border border-hazard bg-hazard/10 p-3 text-[13px] text-hazard" role="alert" data-testid="auth-error">
          {general}
        </p>
      )}
      <button type="submit" className="btn btn-primary w-full" disabled={busy} data-testid="auth-submit">
        {mode === 'login' ? 'Entrar' : 'Crear cuenta'}
      </button>
    </form>
  )
}

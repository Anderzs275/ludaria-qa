import Link from 'next/link'
import { redirect } from 'next/navigation'
import { currentUser } from '@/lib/payload'
import { AuthForm } from '../auth-form'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Crear cuenta' }

const safeNext = (n?: string) => (n && n.startsWith('/') && !n.startsWith('//') ? n : '/perfil')

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams
  if (await currentUser()) redirect(safeNext(next))
  return (
    <div className="mx-auto max-w-md space-y-6">
      <h1 className="text-[32px] leading-9">Crear cuenta</h1>
      <AuthForm mode="register" next={safeNext(next)} />
      <p className="text-[13px] text-muted">
        ¿Ya tienes cuenta? <Link href="/login" className="text-cyan">Inicia sesión</Link>
      </p>
    </div>
  )
}

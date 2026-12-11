import Link from 'next/link'
import { redirect } from 'next/navigation'
import { currentUser } from '@/lib/payload'
import { AuthForm } from '../auth-form'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Iniciar sesión' }

const safeNext = (n?: string) => (n && n.startsWith('/') && !n.startsWith('//') ? n : '/perfil')

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams
  if (await currentUser()) redirect(safeNext(next))
  return (
    <div className="mx-auto max-w-md space-y-6">
      <h1 className="text-[32px] leading-9">Iniciar sesión</h1>
      <AuthForm mode="login" next={safeNext(next)} />
      <p className="text-[13px] text-muted">
        ¿No tienes cuenta?{' '}
        <Link href={`/registro${next ? `?next=${encodeURIComponent(safeNext(next))}` : ''}`} className="text-cyan">
          Regístrate
        </Link>
      </p>
    </div>
  )
}

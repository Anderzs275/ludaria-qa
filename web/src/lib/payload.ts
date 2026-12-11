import config from '@payload-config'
import { headers as nextHeaders } from 'next/headers'
import { getPayload } from 'payload'
import type { User } from '@/payload-types'

export const payloadClient = () => getPayload({ config })

/** Usuario de la sesión actual (cookie payload-token) o null. */
export async function currentUser(): Promise<User | null> {
  const payload = await payloadClient()
  const { user } = await payload.auth({ headers: await nextHeaders() })
  return (user as User) ?? null
}

/** Opciones para que la Local API respete el control de acceso del visitante. */
export const asVisitor = (user: User | null) => ({ overrideAccess: false, user, draft: false })

export const formatDate = (d?: string | null) =>
  d ? new Date(d).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' }) : '—'

import type { Access, FieldAccess, PayloadRequest } from 'payload'

export type Role = 'lector' | 'editor' | 'admin'

export const roleOf = (req: PayloadRequest): Role | null =>
  ((req.user as { role?: Role } | null)?.role ?? null) as Role | null

export const isAdmin = (req: PayloadRequest) => roleOf(req) === 'admin'
export const isStaff = (req: PayloadRequest) => ['admin', 'editor'].includes(roleOf(req) ?? '')

/** Panel /admin: solo Editor y Administrador (HU-006, D-16). */
export const staffOnly = ({ req }: { req: PayloadRequest }) => isStaff(req)

/** Leer contenido editorial: el staff ve todo; el resto solo lo publicado (RT-05). */
export const publishedOrStaff: Access = ({ req }) => {
  if (isStaff(req)) return true
  return { _status: { equals: 'published' } }
}

/**
 * Crear / editar contenido editorial: Editor y Administrador.
 * El Editor nunca puede dejar un documento en estado publicado (D-15).
 */
export const editorialWrite: Access = ({ req, data }) => {
  if (isAdmin(req)) return true
  if (roleOf(req) !== 'editor') return false
  const status = (data as { _status?: string } | undefined)?._status
  return status !== 'published'
}

/** Eliminar: solo Administrador (RF-002.03). */
export const adminOnly: Access = ({ req }) => isAdmin(req)

export const adminFieldOnly: FieldAccess = ({ req }) => isAdmin(req)

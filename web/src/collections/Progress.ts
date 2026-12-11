import type { CollectionConfig, PayloadRequest } from 'payload'
import { isAdmin } from '../access'

/** IDs de pasos válidos de una guía (D-11: el progreso guarda IDs estables, no posiciones). */
export const stepIdsOf = (guide: any): string[] =>
  (guide?.chapters ?? []).flatMap((c: any) => (c.steps ?? []).map((s: any) => String(s.id)))

const ownOrAdmin = ({ req }: { req: PayloadRequest }) => {
  if (isAdmin(req)) return true
  if (!req.user) return false
  return { user: { equals: req.user.id } }
}

const cleanSteps = async (req: PayloadRequest, guideId: unknown, steps: unknown) => {
  const guide = await req.payload.findByID({
    collection: 'guides',
    id: (typeof guideId === 'object' && guideId ? (guideId as any).id : guideId) as string,
    depth: 0,
    overrideAccess: true,
    req,
  })
  const valid = new Set(stepIdsOf(guide))
  const list = Array.isArray(steps) ? steps.map(String) : []
  return [...new Set(list)].filter((s) => valid.has(s)) // RNF-011: sin duplicados ni IDs ajenos
}

export const Progress: CollectionConfig = {
  slug: 'progress',
  labels: { singular: 'Progreso', plural: 'Progresos' },
  admin: { defaultColumns: ['user', 'guide', 'updatedAt'] },
  access: {
    read: ownOrAdmin, // D-13
    create: ({ req }) => Boolean(req.user),
    update: ownOrAdmin,
    delete: ownOrAdmin,
  },
  hooks: {
    beforeChange: [
      async ({ data, req, operation, originalDoc }) => {
        // El progreso siempre pertenece a quien está autenticado (salvo el admin)
        if (operation === 'create' && req.user && !isAdmin(req)) data.user = req.user.id
        if (operation === 'update' && !isAdmin(req)) data.user = originalDoc?.user
        const guide = data.guide ?? originalDoc?.guide
        if (data.completedSteps !== undefined) {
          data.completedSteps = await cleanSteps(req, guide, data.completedSteps)
        }
        return data
      },
    ],
  },
  endpoints: [
    {
      // POST /api/progress/toggle { guide, stepId, completed }
      // Marca o desmarca UN paso; el servidor fusiona por ID, así dos pestañas no se pisan.
      path: '/toggle',
      method: 'post',
      handler: async (req) => {
        if (!req.user) return Response.json({ message: 'No autenticado' }, { status: 401 })
        const body = (await req.json?.()) ?? {}
        const { guide, stepId, completed } = body as {
          guide?: string | number
          stepId?: string
          completed?: boolean
        }
        if (!guide || !stepId || typeof completed !== 'boolean') {
          return Response.json({ message: 'guide, stepId y completed son obligatorios' }, { status: 400 })
        }
        const g = await req.payload
          .find({
            collection: 'guides',
            where: { id: { equals: guide } },
            depth: 0,
            limit: 1,
            overrideAccess: false,
            user: req.user,
            req,
          })
          .then((r) => r.docs[0])
        if (!g) return Response.json({ message: 'Guía no encontrada' }, { status: 404 })
        const valid = stepIdsOf(g)
        if (!valid.includes(String(stepId))) {
          return Response.json({ message: 'El paso no pertenece a la guía' }, { status: 400 })
        }
        const existing = await req.payload.find({
          collection: 'progress',
          where: { and: [{ user: { equals: req.user.id } }, { guide: { equals: g.id } }] },
          depth: 0,
          limit: 1,
          overrideAccess: true,
          req,
        })
        const current = new Set<string>(((existing.docs[0]?.completedSteps as string[]) ?? []).map(String))
        if (completed) current.add(String(stepId))
        else current.delete(String(stepId))
        const completedSteps = [...current]
        const doc = existing.docs[0]
          ? await req.payload.update({
              collection: 'progress',
              id: existing.docs[0].id,
              data: { completedSteps },
              overrideAccess: true,
              req,
            })
          : await req.payload.create({
              collection: 'progress',
              data: { user: req.user.id, guide: g.id, completedSteps },
              overrideAccess: true,
              req,
            })
        const done = (doc.completedSteps as string[]).filter((s) => valid.includes(s)).length
        return Response.json({
          id: doc.id,
          completedSteps: doc.completedSteps,
          done,
          total: valid.length,
          percent: valid.length ? Math.floor((done / valid.length) * 100) : 0,
        })
      },
    },
  ],
  fields: [
    { name: 'user', type: 'relationship', relationTo: 'users', required: true, index: true },
    { name: 'guide', type: 'relationship', relationTo: 'guides', required: true, index: true },
    { name: 'completedSteps', type: 'json', defaultValue: [] },
  ],
}

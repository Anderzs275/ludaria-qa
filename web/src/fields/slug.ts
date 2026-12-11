import type { CollectionSlug, Field } from 'payload'
import { slugify } from '../lib/text'

/**
 * Slug autogenerado desde el título, editable, único sin distinguir mayúsculas (D-17).
 * Se guarda siempre normalizado, así "Elden-Ring" y "elden-ring" chocan.
 */
export const slugField = (collection: CollectionSlug): Field => ({
  name: 'slug',
  type: 'text',
  index: true,
  admin: { position: 'sidebar', description: 'Se genera desde el título si se deja vacío.' },
  hooks: {
    beforeValidate: [
      ({ value, data }) => {
        const base = typeof value === 'string' && value.trim() ? value : (data?.title ?? '')
        return slugify(String(base))
      },
    ],
  },
  validate: async (value: unknown, { req, id }: { req: any; id?: string | number }) => {
    if (!value || typeof value !== 'string') return 'El slug es obligatorio'
    const found = await req.payload.find({
      collection,
      where: { slug: { equals: slugify(value) } },
      draft: true,
      limit: 1,
      depth: 0,
      overrideAccess: true,
      req,
    })
    const other = found.docs.find((d: { id: string | number }) => String(d.id) !== String(id))
    return other ? 'El slug ya existe' : true
  },
})

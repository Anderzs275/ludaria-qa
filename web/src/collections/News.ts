import type { CollectionConfig } from 'payload'
import { adminOnly, editorialWrite, publishedOrStaff } from '../access'
import { auditFields, searchField, stampAudit, stampSearch, titleField } from '../fields/editorial'
import { slugField } from '../fields/slug'

export const News: CollectionConfig = {
  slug: 'news',
  labels: { singular: 'Noticia', plural: 'Noticias' },
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'category', '_status', 'updatedAt'] },
  defaultSort: '-publishedAt',
  versions: { drafts: true, maxPerDoc: 20 },
  access: {
    read: publishedOrStaff,
    create: editorialWrite,
    update: editorialWrite,
    delete: adminOnly,
    readVersions: ({ req }) => ['admin', 'editor'].includes((req.user as any)?.role),
  },
  hooks: { beforeChange: [stampAudit, stampSearch('title', 'excerpt')] },
  fields: [
    titleField,
    slugField('news'),
    {
      name: 'category',
      label: 'Categoría',
      type: 'select',
      required: true,
      defaultValue: 'noticia',
      options: [
        { label: 'Noticia', value: 'noticia' },
        { label: 'Análisis', value: 'analisis' },
        { label: 'Trofeos', value: 'trofeos' },
        { label: 'Técnica', value: 'tecnica' },
      ],
    },
    { name: 'cover', label: 'Imagen', type: 'upload', relationTo: 'media' },
    { name: 'excerpt', label: 'Resumen', type: 'textarea', maxLength: 400 },
    { name: 'body', label: 'Cuerpo', type: 'textarea' },
    { name: 'game', label: 'Juego relacionado', type: 'relationship', relationTo: 'games' },
    {
      name: 'score',
      label: 'Nota (0–10)',
      type: 'number',
      min: 0,
      max: 10,
      admin: { condition: (d) => d?.category === 'analisis' },
    },
    { name: 'youtubeUrl', label: 'Video de YouTube', type: 'text' },
    {
      name: 'publishedAt',
      label: 'Fecha',
      type: 'date',
      defaultValue: () => new Date().toISOString(),
      admin: { position: 'sidebar' },
    },
    ...auditFields,
    searchField,
  ],
}

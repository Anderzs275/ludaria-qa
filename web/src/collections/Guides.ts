import type { CollectionConfig } from 'payload'
import { adminOnly, editorialWrite, publishedOrStaff } from '../access'
import { auditFields, searchField, stampAudit, stampSearch, titleField } from '../fields/editorial'
import { slugField } from '../fields/slug'

export const Guides: CollectionConfig = {
  slug: 'guides',
  labels: { singular: 'Guía', plural: 'Guías' },
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'game', '_status', 'updatedAt'] },
  versions: { drafts: true, maxPerDoc: 20 },
  access: {
    read: publishedOrStaff,
    create: editorialWrite,
    update: editorialWrite,
    delete: adminOnly,
    readVersions: ({ req }) => ['admin', 'editor'].includes((req.user as any)?.role),
  },
  hooks: { beforeChange: [stampAudit, stampSearch('title', 'summary')] },
  fields: [
    titleField,
    slugField('guides'),
    { name: 'game', label: 'Juego', type: 'relationship', relationTo: 'games', required: true },
    { name: 'summary', label: 'Resumen', type: 'textarea', maxLength: 600 },
    { name: 'author', label: 'Autor', type: 'text' },
    { name: 'featured', label: 'Destacada en portada', type: 'checkbox', defaultValue: false },
    {
      name: 'chapters',
      label: 'Capítulos',
      type: 'array',
      admin: { description: 'El orden de la lista es el orden de la guía.' },
      fields: [
        { name: 'title', label: 'Título del capítulo', type: 'text', required: true },
        {
          name: 'steps',
          label: 'Pasos',
          type: 'array',
          fields: [
            { name: 'title', label: 'Título del paso', type: 'text', required: true },
            { name: 'description', label: 'Descripción', type: 'textarea', maxLength: 4000 },
            { name: 'image', label: 'Imagen', type: 'upload', relationTo: 'media' },
            {
              type: 'row',
              fields: [
                { name: 'prerequisite', label: 'Requisito previo', type: 'text' },
                { name: 'reward', label: 'Recompensa', type: 'text' },
                { name: 'trophy', label: 'Trofeo asociado', type: 'text' },
              ],
            },
            {
              name: 'markerType',
              label: 'Marcador',
              type: 'select',
              options: [
                { label: 'Historia', value: 'historia' },
                { label: 'Coleccionable', value: 'coleccionable' },
                { label: 'Jefe', value: 'jefe' },
              ],
            },
            { name: 'isMissable', label: 'Es perdible', type: 'checkbox', defaultValue: false },
            {
              name: 'missableWarning',
              label: 'Advertencia de perdible',
              type: 'textarea',
              admin: { condition: (_, s) => Boolean(s?.isMissable) },
              validate: (v: unknown, { siblingData }: { siblingData: any }) =>
                siblingData?.isMissable && !(typeof v === 'string' && v.trim())
                  ? 'Un paso perdible necesita su advertencia'
                  : true,
            },
          ],
        },
      ],
    },
    ...auditFields,
    searchField,
  ],
}

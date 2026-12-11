import { APIError, type CollectionConfig } from 'payload'
import { adminOnly, editorialWrite, publishedOrStaff } from '../access'
import { auditFields, searchField, stampAudit, stampSearch, titleField } from '../fields/editorial'
import { slugField } from '../fields/slug'

export const Games: CollectionConfig = {
  slug: 'games',
  labels: { singular: 'Juego', plural: 'Juegos' },
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'slug', '_status', 'updatedAt'] },
  versions: { drafts: true, maxPerDoc: 20 },
  access: {
    read: publishedOrStaff,
    create: editorialWrite,
    update: editorialWrite,
    delete: adminOnly,
    readVersions: ({ req }) => ['admin', 'editor'].includes((req.user as any)?.role),
  },
  hooks: {
    beforeChange: [stampAudit, stampSearch('title', 'developer', 'summary')],
    beforeDelete: [
      // D-18: no se elimina un juego con guías
      async ({ req, id }) => {
        const guides = await req.payload.count({
          collection: 'guides',
          where: { game: { equals: id } },
          overrideAccess: true,
          req,
        })
        if (guides.totalDocs > 0) throw new APIError('El juego tiene guías asociadas', 400)
      },
    ],
  },
  fields: [
    titleField,
    slugField('games'),
    { name: 'cover', label: 'Portada', type: 'upload', relationTo: 'media' },
    { name: 'summary', label: 'Resumen', type: 'textarea', maxLength: 600 },
    {
      type: 'row',
      fields: [
        { name: 'developer', label: 'Desarrollador', type: 'text' },
        { name: 'publisher', label: 'Editor', type: 'text' },
        { name: 'releaseDate', label: 'Lanzamiento', type: 'date' },
      ],
    },
    {
      name: 'platforms',
      label: 'Plataformas',
      type: 'select',
      hasMany: true,
      options: ['PS5', 'PS4', 'Xbox Series X/S', 'Xbox One', 'PC', 'Switch', 'Switch 2'],
    },
    { name: 'genres', label: 'Géneros', type: 'text', hasMany: true },
    {
      type: 'row',
      fields: [
        {
          name: 'difficulty',
          label: 'Dificultad (0–10)',
          type: 'number',
          min: 0,
          max: 10,
          admin: { step: 0.1 },
        },
        {
          name: 'hoursTo100',
          label: 'Horas al 100 %',
          type: 'number',
          validate: (v: unknown) =>
            v === null || v === undefined || (typeof v === 'number' && v > 0)
              ? true
              : 'Las horas deben ser mayores que 0',
        },
      ],
    },
    {
      name: 'trophies',
      label: 'Trofeos',
      type: 'array',
      fields: [
        { name: 'name', label: 'Nombre', type: 'text', required: true },
        { name: 'description', label: 'Descripción', type: 'textarea' },
        {
          name: 'type',
          label: 'Tipo',
          type: 'select',
          required: true,
          options: [
            { label: 'Platino', value: 'platino' },
            { label: 'Oro', value: 'oro' },
            { label: 'Plata', value: 'plata' },
            { label: 'Bronce', value: 'bronce' },
          ],
        },
        { name: 'rarity', label: 'Rareza (%)', type: 'number', min: 0, max: 100 },
      ],
    },
    ...auditFields,
    searchField,
  ],
}

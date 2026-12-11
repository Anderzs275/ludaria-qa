import type { CollectionBeforeChangeHook, Field } from 'payload'
import { normalize } from '../lib/text'

/** Quién creó y quién modificó por última vez (RF-007.03). */
export const auditFields: Field[] = [
  {
    name: 'createdBy',
    type: 'relationship',
    relationTo: 'users',
    access: { create: () => false, update: () => false },
    admin: { readOnly: true, position: 'sidebar' },
  },
  {
    name: 'updatedBy',
    type: 'relationship',
    relationTo: 'users',
    access: { create: () => false, update: () => false },
    admin: { readOnly: true, position: 'sidebar' },
  },
]

/** Texto normalizado para la búsqueda sin tildes ni mayúsculas (D-21). */
export const searchField: Field = {
  name: 'searchText',
  type: 'text',
  index: true,
  admin: { hidden: true },
  access: { create: () => false, update: () => false },
}

export const stampAudit: CollectionBeforeChangeHook = ({ data, req, operation }) => {
  if (req.user) {
    if (operation === 'create') data.createdBy = req.user.id
    data.updatedBy = req.user.id
  }
  return data
}

export const stampSearch =
  (...keys: string[]): CollectionBeforeChangeHook =>
  ({ data }) => {
    data.searchText = normalize(keys.map((k) => String(data[k] ?? '')).join(' '))
    return data
  }

/** Título obligatorio y sin "solo espacios" (RT-06). */
export const titleField: Field = {
  name: 'title',
  type: 'text',
  required: true,
  maxLength: 150,
  validate: (value: unknown) =>
    typeof value === 'string' && value.trim().length > 0 ? true : 'Campo obligatorio',
  hooks: { beforeValidate: [({ value }) => (typeof value === 'string' ? value.trim() : value)] },
}

import { ValidationError, type CollectionConfig } from 'payload'
import { adminFieldOnly, isAdmin, staffOnly } from '../access'

const PASSWORD_RE = /^(?=.*[A-Za-z])(?=.*\d).{8,128}$/

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Usuario', plural: 'Usuarios' },
  admin: { useAsTitle: 'username', defaultColumns: ['username', 'email', 'role'] },
  auth: {
    maxLoginAttempts: 5, // D-02
    lockTime: 15 * 60 * 1000, // D-02: 15 min
    tokenExpiration: 2 * 60 * 60, // D-06: 2 h
    cookies: { sameSite: 'Lax' },
  },
  access: {
    admin: staffOnly, // D-16
    create: () => true, // registro público (HU-001)
    read: ({ req }) => {
      if (isAdmin(req)) return true
      if (!req.user) return false
      return { id: { equals: req.user.id } }
    },
    update: ({ req }) => {
      if (isAdmin(req)) return true
      if (!req.user) return false
      return { id: { equals: req.user.id } }
    },
    delete: ({ req }) => isAdmin(req),
  },
  hooks: {
    beforeValidate: [
      ({ data, req, operation }) => {
        if (!data) return data
        // D-04: correo en minúsculas y sin espacios
        if (typeof data.email === 'string') data.email = data.email.trim().toLowerCase()
        if (typeof data.username === 'string') data.username = data.username.trim()
        // D-01: contraseña 8–128 con letra y número
        const pwd = (data as { password?: unknown }).password
        if ((operation === 'create' || pwd !== undefined) && !PASSWORD_RE.test(String(pwd ?? ''))) {
          throw new ValidationError({
            collection: 'users',
            req,
            errors: [
              {
                path: 'password',
                message:
                  'La contraseña debe tener entre 8 y 128 caracteres, con al menos una letra y un número',
              },
            ],
          })
        }
        return data
      },
    ],
    beforeChange: [
      ({ data, req, operation }) => {
        // D-08: el registro público (REST/GraphQL) siempre crea Lector.
        // La API local (script de semilla) queda fuera: no es un registro público.
        if (operation === 'create' && req.payloadAPI !== 'local' && !isAdmin(req)) data.role = 'lector'
        return data
      },
    ],
  },
  fields: [
    {
      name: 'username',
      label: 'Nombre de usuario',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      validate: async (value: unknown, { req, id }: { req: any; id?: string | number }) => {
        if (typeof value !== 'string' || !/^[A-Za-z0-9_]{3,20}$/.test(value)) {
          return 'El usuario debe tener de 3 a 20 caracteres: letras, números o _'
        }
        const found = await req.payload.find({
          collection: 'users',
          where: { username: { like: value } },
          overrideAccess: true,
          depth: 0,
          limit: 50,
          req,
        })
        const clash = found.docs.find(
          (d: { id: string | number; username: string }) =>
            d.username.toLowerCase() === value.toLowerCase() && String(d.id) !== String(id),
        )
        return clash ? 'Este usuario ya está en uso' : true
      },
    },
    {
      name: 'role',
      label: 'Rol',
      type: 'select',
      required: true,
      defaultValue: 'lector',
      saveToJWT: true,
      options: [
        { label: 'Lector', value: 'lector' },
        { label: 'Editor', value: 'editor' },
        { label: 'Administrador', value: 'admin' },
      ],
      access: { create: adminFieldOnly, update: adminFieldOnly }, // D-08, RF-002.04
    },
  ],
}

/**
 * Añade las imágenes semilla a los juegos y noticias que no tienen portada.
 * Uso:  npm run seed:images   (no borra ni reemplaza nada, a diferencia de `npm run seed`)
 */
import config from '@payload-config'
import { getPayload } from 'payload'
import { ensureSeedImages } from './lib/seed-images'

const payload = await getPayload({ config })
const covers = await ensureSeedImages(payload)

let updated = 0
for (const collection of ['games', 'news'] as const) {
  for (const [slug, cover] of Object.entries(covers[collection])) {
    const doc = (
      await payload.find({ collection, where: { slug: { equals: slug } }, draft: true, depth: 0, limit: 1, overrideAccess: true })
    ).docs[0]
    if (!doc || doc.cover) continue
    await payload.update({
      collection,
      id: doc.id,
      data: { cover, _status: doc._status },
      draft: doc._status === 'draft',
      overrideAccess: true,
    })
    updated++
  }
}

payload.logger.info(`Imágenes listas ✔ (${updated} portadas asignadas)`)
process.exit(0)

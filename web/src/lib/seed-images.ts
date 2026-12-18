import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import type { Payload } from 'payload'

const ASSETS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../seed-assets')
const MEDIA_DIR = path.resolve(process.cwd(), 'media')

/** Imagen semilla de cada juego y noticia, por slug. Origen y derechos: seed-assets/CREDITOS.md */
const IMAGES = {
  games: {
    'elden-ring-shadow-of-the-erdtree': ['seed-elden-ring.jpg', 'Un jinete contempla el Árbol Sombrío sobre la Tierra Sombría'],
    'black-myth-wukong': ['seed-wukong.jpg', 'El Predestinado bebe de su calabaza en un paisaje nevado'],
    'hollow-knight-silksong': ['seed-silksong.jpg', 'Hornet entre farolas y lápidas en la niebla'],
    'pokemon-leyendas-z-a': ['seed-pokemon-za.jpg', 'Entrenadores y Pokémon combaten de noche en Ciudad Luminalia'],
    'juego-de-prueba-qa': ['seed-juego-prueba-qa.jpg', 'Lista de pasos con tres de cuatro completados'],
  },
  news: {
    'parche-1-14-elden-ring': ['seed-elden-ring-parche.jpg', 'Una guerrera de capa azul apunta con su espada a un caballero montado'],
    'analisis-pokemon-leyendas-z-a': ['seed-pokemon-za-analisis.jpg', 'Plaza de Ciudad Luminalia con la Torre Prisma al fondo'],
    'trofeos-silent-hill-2-remake': ['seed-silent-hill-2.jpg', 'Calle desierta de Silent Hill cubierta de niebla'],
    'silksong-fecha-filtrada': ['seed-silksong-noticia.jpg', 'Hornet en una gruta cubierta de musgo'],
  },
} as const

type Collection = keyof typeof IMAGES
export type CoverIds = Record<Collection, Record<string, number>>

/** Sube las imágenes semilla a `media`. Reutiliza las que ya existen, así que se puede repetir. */
export async function ensureSeedImages(payload: Payload): Promise<CoverIds> {
  const ids: CoverIds = { games: {}, news: {} }
  for (const collection of ['games', 'news'] as const) {
    for (const [slug, [filename, alt]] of Object.entries(IMAGES[collection])) {
      const found = (
        await payload.find({ collection: 'media', where: { filename: { equals: filename } }, limit: 1, overrideAccess: true })
      ).docs[0]
      if (found && fs.existsSync(path.join(MEDIA_DIR, filename))) {
        ids[collection][slug] = found.id
        continue
      }
      // Falta el registro o el archivo (media/ no se sube al repositorio): se vuelve a cargar
      const file = { data: { alt }, filePath: path.join(ASSETS, filename), overwriteExistingFiles: true, overrideAccess: true }
      const saved = found
        ? await payload.update({ collection: 'media', id: found.id, ...file })
        : await payload.create({ collection: 'media', ...file })
      ids[collection][slug] = saved.id
    }
  }
  return ids
}

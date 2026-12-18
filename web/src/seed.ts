/**
 * Datos semilla del ambiente QA (ver resultados_qa/02_casos-prueba.md §1).
 * Uso:  npm run seed   (borra y vuelve a crear todo el contenido)
 */
import config from '@payload-config'
import { getPayload } from 'payload'
import { ensureSeedImages } from './lib/seed-images'

const payload = await getPayload({ config })
const sys = { overrideAccess: true } as const

// --- limpiar (orden: progreso → guías → noticias → juegos → usuarios) ---
for (const collection of ['progress', 'guides', 'news', 'games', 'users'] as const) {
  await payload.delete({ collection, where: { id: { exists: true } }, ...sys })
}

// --- usuarios (contraseñas de prueba, documentadas en docs/ambiente-qa.md) ---
const users = [
  { username: 'ana_lectora', email: 'lector.ana@ludaria.test', password: 'Ana2026pass', role: 'lector' },
  { username: 'diego_lector', email: 'lector.diego@ludaria.test', password: 'Diego2026pass', role: 'lector' },
  { username: 'bruno_editor', email: 'editor.bruno@ludaria.test', password: 'Bruno2026pass', role: 'editor' },
  { username: 'carla_admin', email: 'admin.carla@ludaria.test', password: 'Carla2026pass', role: 'admin' },
] as const
for (const u of users) await payload.create({ collection: 'users', data: { ...u }, ...sys })

// --- imágenes (las que ya existen se reutilizan) ---
const covers = await ensureSeedImages(payload)

// --- juegos ---
type Status = 'draft' | 'published'
const game = async (data: Record<string, unknown>, status: Status = 'published') =>
  payload.create({ collection: 'games', data: { cover: covers.games[data.slug as string], ...data, _status: status } as any, draft: status === 'draft', ...sys })

const elden = await game({
  title: 'Elden Ring: Shadow of the Erdtree',
  slug: 'elden-ring-shadow-of-the-erdtree',
  summary: 'La expansión de Elden Ring lleva al Sinluz a la Tierra Sombría tras los pasos de Miquella.',
  developer: 'FromSoftware',
  publisher: 'Bandai Namco',
  releaseDate: '2024-06-21T00:00:00.000Z',
  platforms: ['PS5', 'PC', 'Xbox Series X/S'],
  genres: ['Action RPG', 'Soulslike', 'Mundo abierto'],
  difficulty: 8.9,
  hoursTo100: 45,
  trophies: [
    { name: 'Señor del Árbol Sombrío', description: 'Derrota al Consorte Prometido Radahn.', type: 'oro', rarity: 12.4 },
    { name: 'Cazador de Fragmentos', description: 'Consume los 50 fragmentos del Árbol Sombrío.', type: 'plata', rarity: 18.1 },
    { name: 'El Santo Trina', description: 'Escucha las palabras finales de Santa Trina.', type: 'plata', rarity: 22.8 },
  ],
})
const wukong = await game({
  title: 'Black Myth: Wukong',
  slug: 'black-myth-wukong',
  summary: 'Action RPG basado en Viaje al Oeste.',
  developer: 'Game Science',
  publisher: 'Game Science',
  releaseDate: '2024-08-20T00:00:00.000Z',
  platforms: ['PS5', 'PC'],
  genres: ['Action RPG'],
  difficulty: 7.5,
  hoursTo100: 60,
  trophies: [{ name: 'El Gran Sabio', description: 'Consigue todos los trofeos.', type: 'platino', rarity: 4.2 }],
})
const silksong = await game(
  {
    title: 'Hollow Knight: Silksong',
    slug: 'hollow-knight-silksong',
    summary: 'Ficha en preparación.',
    developer: 'Team Cherry',
    platforms: ['PC', 'Switch 2'],
    genres: ['Metroidvania'],
    difficulty: 8,
    hoursTo100: 50,
  },
  'draft',
)
const pokemon = await game({
  title: 'Pokémon Leyendas Z-A',
  slug: 'pokemon-leyendas-z-a',
  summary: 'Aventura en Ciudad Luminalia.',
  developer: 'Game Freak',
  publisher: 'Nintendo',
  releaseDate: '2025-10-16T00:00:00.000Z',
  platforms: ['Switch', 'Switch 2'],
  genres: ['RPG'],
  difficulty: 3.5,
  hoursTo100: 70,
})
const qaGame = await game({
  title: 'Juego de Prueba QA',
  slug: 'juego-de-prueba-qa',
  summary: 'Juego ficticio para validar el cálculo del progreso.',
  developer: 'Ludaria QA',
  platforms: ['PC'],
  genres: ['Prueba'],
  difficulty: 1,
  hoursTo100: 1,
})

// --- guías ---
const steps = (n: number, prefix = 'Paso') =>
  Array.from({ length: n }, (_, i) => ({ title: `${prefix} ${i + 1}`, description: `Instrucciones del ${prefix.toLowerCase()} ${i + 1}.` }))
const guide = async (data: Record<string, unknown>, status: Status = 'published') =>
  payload.create({ collection: 'guides', data: { ...data, _status: status } as any, draft: status === 'draft', ...sys })

await guide({
  title: 'Elden Ring: Shadow of the Erdtree — recorrido completo al 100%',
  slug: 'elden-ring-shadow-erdtree-100',
  game: elden.id,
  featured: true,
  author: 'Ludaria Staff',
  summary: 'Ruta optimizada para completar las misiones de NPC, conseguir los 50 fragmentos del Árbol Sombrío y desbloquear todos los finales en una sola vuelta.',
  chapters: [
    {
      title: 'Preparación y requisitos',
      steps: [
        { title: 'Derrotar a Mohg, Señor de la Sangre', description: 'Requisito para entrar al DLC: derrota a Mohg en el Palacio de Mohgwyn.', markerType: 'jefe' },
        { title: 'Derrotar a Radahn, Azote de las Estrellas', description: 'Segundo requisito. Hazlo después del festival en Castillo Redmane.', markerType: 'jefe' },
        { title: 'Tocar la mano de Miquella', description: 'En el capullo de Mohgwyn: te transporta a la Tierra Sombría.', markerType: 'historia' },
      ],
    },
    {
      title: 'Llanura de las Tumbas y Almacén Central',
      steps: [
        { title: 'Activar la Gracia del Cementerio', description: 'Primera gracia de la Tierra Sombría.', markerType: 'historia' },
        {
          title: 'El encuentro con Freyja y Ansbach',
          description: 'Antes de cruzar la puerta dorada del séptimo piso del almacén, entrega la carta a Freyja y habla con Ansbach.',
          markerType: 'historia',
          isMissable: true,
          missableWarning: 'Si cruzas la niebla sin hablar primero con Ansbach, no obtendrás el encantamiento «Anillo de Luz de Miquella» y su línea de misión fallará para toda la vuelta.',
          prerequisite: 'Carta de Ansbach en el inventario',
          reward: 'Arco de Freyja y armadura de Melenudos',
          trophy: 'Señor de las Ruinas',
        },
        { title: 'Fragmento de Árbol Sombrío #14', description: 'En la estatua de Miquella sobre el acantilado oriental, junto al ascensor del campanario.', markerType: 'coleccionable' },
      ],
    },
    {
      title: 'Castillo de Ensis',
      steps: [
        { title: 'Derrotar a Rellana, Caballera de las Lunas Gemelas', description: 'Jefa del Castillo de Ensis. Usa el escudo para su combo de lunas.', markerType: 'jefe', trophy: 'Rellana' },
        { title: 'Recoger la Ceniza de Guerra de la torre', description: 'En el tejado de la torre oeste, tras la segunda gracia del castillo.', markerType: 'coleccionable' },
      ],
    },
  ],
})
await guide({ title: 'Guía de prueba — 3 pasos', slug: 'guia-prueba-3-pasos', game: qaGame.id, summary: 'Guía mínima para validar el cálculo de progreso.', chapters: [{ title: 'Único capítulo', steps: steps(3) }] })
await guide({
  title: 'Guía de prueba — 200 pasos',
  slug: 'guia-prueba-200-pasos',
  game: qaGame.id,
  summary: 'Guía grande para validar redondeo y rendimiento.',
  chapters: [1, 2, 3, 4].map((c) => ({ title: `Bloque ${c}`, steps: steps(50, `Tarea ${c}.`) })),
})
await guide({ title: 'Guía vacía', slug: 'guia-vacia', game: qaGame.id, summary: 'Guía publicada sin capítulos.', chapters: [] })
await guide({ title: 'Pokémon Leyendas Z-A: guía del 100%', slug: 'pokemon-leyendas-z-a-100', game: pokemon.id, summary: 'Todas las misiones secundarias y el Pokédex completo.', chapters: [{ title: 'Ciudad Luminalia', steps: steps(4) }] })
await guide({ title: 'Black Myth: Wukong — ruta pacífica de jefes', slug: 'black-myth-wukong-100', game: wukong.id, summary: 'BORRADOR: guía en revisión con spoilers del final.', chapters: [{ title: 'Capítulo 1', steps: steps(3) }] }, 'draft')
await guide({ title: 'Elden Ring: todos los jefes (borrador)', slug: 'elden-ring-jefes-borrador', game: elden.id, summary: 'BORRADOR: lista de jefes sin verificar.', chapters: [{ title: 'Jefes', steps: steps(2) }] }, 'draft')
await guide({ title: 'Hollow Knight: Silksong — guía del 100%', slug: 'hollow-knight-silksong-100', game: silksong.id, summary: 'Guía publicada de un juego aún en borrador.', chapters: [{ title: 'Inicio', steps: steps(2) }] })

// --- noticias ---
const news = async (data: Record<string, unknown>, status: Status = 'published') =>
  payload.create({ collection: 'news', data: { cover: covers.news[data.slug as string], ...data, _status: status } as any, draft: status === 'draft', ...sys })
await news({ title: 'Parche 1.14 de Elden Ring añade balizas y corrige la misión de Ymir', slug: 'parche-1-14-elden-ring', category: 'noticia', game: elden.id, excerpt: 'FromSoftware corrige el bug de la Catedral de Manus Metyr.', body: 'El parche 1.14 resuelve los problemas de trigger que impedían conseguir el amuleto primordial.', publishedAt: '2026-12-09T10:00:00.000Z' })
await news({ title: 'Análisis: Pokémon Leyendas Z-A', slug: 'analisis-pokemon-leyendas-z-a', category: 'analisis', score: 7.5, game: pokemon.id, excerpt: 'Una ciudad viva con combates en tiempo real.', body: 'Leyendas Z-A apuesta por Ciudad Luminalia como único escenario…', publishedAt: '2026-12-08T10:00:00.000Z' })
await news({ title: 'Guía de trofeos de Silent Hill 2 Remake: todos los coleccionables', slug: 'trofeos-silent-hill-2-remake', category: 'trofeos', excerpt: 'Las 26 fotos fantasma, notas perdidas y los 8 finales.', body: 'Checklist cronológico en dos pasadas limpias.', publishedAt: '2026-12-07T10:00:00.000Z' })
await news({ title: 'Silksong: fecha de lanzamiento filtrada', slug: 'silksong-fecha-filtrada', category: 'noticia', game: silksong.id, excerpt: 'BORRADOR: pendiente de confirmar.', body: 'No publicar sin fuente oficial.' }, 'draft')

payload.logger.info('Seed completo ✔')
process.exit(0)

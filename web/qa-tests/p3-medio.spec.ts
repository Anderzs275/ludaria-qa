/**
 * P3 · Medio (03_estrategia-rbt.md, áreas #10 a #12) — 12 casos.
 * Orden: registro y validaciones → integridad editorial → ficha de juego.
 */
import { apiAs, bySlug, expect, test } from './helpers'

test.describe.configure({ mode: 'default' })

const reg = (username: string, email: string, password: string) => ({ username, email, password })
const fieldMsg = (body: any, path: string) =>
  (body?.errors ?? []).flatMap((e: any) => e?.data?.errors ?? []).find((f: any) => f.path === path)?.message ??
  body?.errors?.[0]?.message

test.describe('P3 · Registro y validaciones (RBT #10)', () => {
  test('TC-001 Registrar una cuenta de lector con datos válidos', async ({ ev, page }) => {
    await page.goto('/registro')
    await page.getByLabel('Nombre de usuario').fill('ana_perez')
    await page.getByLabel('Correo').fill('ana.perez@ludaria.test')
    await page.getByLabel('Contraseña').fill('Ana2026pass')
    const created = page.waitForResponse((r) => r.url().endsWith('/api/users') && r.request().method() === 'POST')
    await page.getByTestId('auth-submit').click()
    const res = await created
    const body = await res.json()
    await page.waitForURL(/\/perfil/)
    const shown = await page.getByTestId('profile-username').innerText()
    ev.got(`Registro web → HTTP ${res.status()}, rol = ${body?.doc?.role}; redirige a /perfil con sesión de "${shown}"`)
    await ev.shot(page)
    expect(res.status()).toBe(201)
    expect(body.doc.role).toBe('lector')
    expect(shown.toLowerCase()).toBe('ana_perez')
  })

  test('TC-002 Validar el límite inferior de longitud de contraseña', async ({ ev }) => {
    const anon = await apiAs(ev, null)
    const a = await anon.call('POST', '/api/users', reg('tc002_a', 'tc002a@ludaria.test', 'Abc1234'))
    const b = await anon.call('POST', '/api/users', reg('tc002_b', 'tc002b@ludaria.test', 'Abc12345'))
    ev.got(`7 caracteres → HTTP ${a.status} "${fieldMsg(a.body, 'password')}"; 8 caracteres → HTTP ${b.status}`)
    expect(a.status).toBe(400)
    expect(b.status).toBe(201)
  })

  test('TC-003 Validar el límite superior de longitud de contraseña', async ({ ev }) => {
    const anon = await apiAs(ev, null)
    const a = await anon.call('POST', '/api/users', reg('tc003_a', 'tc003a@ludaria.test', 'a'.repeat(127) + '1'))
    const b = await anon.call('POST', '/api/users', reg('tc003_b', 'tc003b@ludaria.test', 'a'.repeat(128) + '1'))
    ev.got(`128 caracteres → HTTP ${a.status}; 129 caracteres → HTTP ${b.status} "${fieldMsg(b.body, 'password')}"`)
    expect(a.status).toBe(201)
    expect(b.status).toBe(400)
  })

  test('TC-004 Rechazar contraseña sin número o sin letra', async ({ ev }) => {
    const anon = await apiAs(ev, null)
    const a = await anon.call('POST', '/api/users', reg('tc004_a', 'tc004a@ludaria.test', 'abcdefgh'))
    const b = await anon.call('POST', '/api/users', reg('tc004_b', 'tc004b@ludaria.test', '12345678'))
    const ma = fieldMsg(a.body, 'password')
    ev.got(`Solo letras → HTTP ${a.status} "${ma}"; solo números → HTTP ${b.status} "${fieldMsg(b.body, 'password')}"`)
    expect(a.status).toBe(400)
    expect(b.status).toBe(400)
    expect(ma).toMatch(/al menos una letra y un número/)
  })

  test('TC-005 Rechazar correo duplicado con distinta capitalización', async ({ ev }) => {
    const anon = await apiAs(ev, null)
    const r = await anon.call('POST', '/api/users', reg('ana_dos', 'ANA.PEREZ@LUDARIA.TEST', 'Ana2026pass'))
    const msg = fieldMsg(r.body, 'email')
    ev.got(`Correo en mayúsculas ya registrado → HTTP ${r.status} "${msg}"`)
    expect(r.status).toBe(400)
    expect(msg).toBe('Este correo ya está en uso')
  })

  test('TC-006 Normalizar el correo a minúsculas y sin espacios', async ({ ev }) => {
    const anon = await apiAs(ev, null)
    const r = await anon.call('POST', '/api/users', reg('luis_gomez', '  Luis.Gomez@Ludaria.TEST ', 'Luis2026pass'))
    ev.got(`HTTP ${r.status}; correo guardado = "${r.body?.doc?.email}"`)
    expect(r.status).toBe(201)
    expect(r.body.doc.email).toBe('luis.gomez@ludaria.test')
  })

  test('TC-008 Validar la longitud del nombre de usuario', async ({ ev }) => {
    const anon = await apiAs(ev, null)
    const out: Record<string, number> = {}
    for (const [i, u] of ['ab', 'abc', 'a'.repeat(20), 'b'.repeat(21)].entries()) {
      out[`${u.length}`] = (await anon.call('POST', '/api/users', reg(u, `tc008_${i}@ludaria.test`, 'User2026pass'))).status
    }
    ev.got(`Longitud → HTTP: ${JSON.stringify(out)}`)
    expect(out).toEqual({ '2': 400, '3': 201, '20': 201, '21': 400 })
  })
})

test.describe('P3 · Integridad editorial (RBT #11)', () => {
  test('TC-038 Rechazar un slug duplicado sin importar mayúsculas', async ({ ev }) => {
    const carla = await apiAs(ev, 'carla')
    const r = await carla.call('POST', '/api/games', { title: 'Elden copia', slug: 'Elden-Ring-Shadow-Of-The-Erdtree' })
    const msg = fieldMsg(r.body, 'slug')
    ev.got(`Slug duplicado en mayúsculas → HTTP ${r.status} "${msg}"`)
    expect(r.status).toBe(400)
    expect(msg).toBe('El slug ya existe')
  })

  test('TC-039 Impedir eliminar un juego con guías', async ({ ev }) => {
    const carla = await apiAs(ev, 'carla')
    const elden = await bySlug(carla, 'games', 'elden-ring-shadow-of-the-erdtree')
    const r = await carla.call('DELETE', `/api/games/${elden.id}`)
    const still = await bySlug(carla, 'games', 'elden-ring-shadow-of-the-erdtree')
    ev.got(`DELETE juego con guías → HTTP ${r.status} "${r.body?.errors?.[0]?.message}"; juego sigue existiendo: ${Boolean(still)}`)
    expect(r.status).toBe(400)
    expect(r.body.errors[0].message).toBe('El juego tiene guías asociadas')
    expect(still).toBeTruthy()
  })
})

test.describe('P3 · Ficha de juego (RBT #12)', () => {
  test('TC-029 Mostrar la ficha de juego con datos y trofeos', async ({ ev, page }) => {
    await page.goto('/juegos/elden-ring-shadow-of-the-erdtree')
    const sheet = (await page.getByTestId('game-sheet').innerText()).replace(/\s+/g, ' ')
    const trophies = await page.getByTestId('trophy').allInnerTexts()
    const header = await page.locator('section').first().innerText()
    ev.got(`Ficha técnica: ${sheet}`)
    ev.got(`Trofeos: ${trophies.length} → ${JSON.stringify(trophies.map((t) => t.replace(/\s+/g, ' ')))}`)
    ev.got(`Cabecera: ${header.replace(/\s+/g, ' ')}`)
    await ev.shot(page)
    expect(sheet).toMatch(/FromSoftware/)
    expect(sheet).toMatch(/PS5/)
    expect(sheet).toMatch(/8\.9\/10/)
    expect(sheet).toMatch(/45 horas/)
    expect(header).toMatch(/21 jun 2024/i)
    expect(trophies).toHaveLength(3)
    expect(trophies[0]).toMatch(/12\.4% de jugadores/)
  })

  test('TC-031 Validar rangos de dificultad y rareza al guardar', async ({ ev }) => {
    const carla = await apiAs(ev, 'carla')
    const g = await bySlug(carla, 'games', 'elden-ring-shadow-of-the-erdtree')
    const d101 = await carla.call('PATCH', `/api/games/${g.id}`, { difficulty: 10.1 })
    const d100 = await carla.call('PATCH', `/api/games/${g.id}`, { difficulty: 10.0 })
    const trophies = (g.trophies ?? []).map((t: any, i: number) => ({ ...t, rarity: i === 0 ? 100.1 : t.rarity }))
    const r1001 = await carla.call('PATCH', `/api/games/${g.id}`, { trophies })
    const h0 = await carla.call('PATCH', `/api/games/${g.id}`, { hoursTo100: 0 })
    await carla.call('PATCH', `/api/games/${g.id}`, { difficulty: 8.9 }) // restaurar
    ev.got(`dificultad 10.1 → ${d101.status}; 10.0 → ${d100.status}; rareza 100.1 → ${r1001.status}; horas 0 → ${h0.status}`)
    expect([d101.status, d100.status, r1001.status, h0.status]).toEqual([400, 200, 400, 400])
  })

  test('TC-032 Responder 404 a un juego inexistente o en borrador', async ({ ev, page }) => {
    const a = await page.goto('/juegos/no-existe')
    await ev.shot(page, 'no_existe')
    const b = await page.goto('/juegos/hollow-knight-silksong')
    await ev.shot(page, 'borrador')
    const shown = await page.getByTestId('not-found').count()
    ev.got(`/juegos/no-existe → HTTP ${a?.status()}; /juegos/hollow-knight-silksong → HTTP ${b?.status()}; página 404 propia: ${shown > 0}`)
    expect(a?.status()).toBe(404)
    expect(b?.status()).toBe(404)
    expect(shown).toBe(1)
  })
})

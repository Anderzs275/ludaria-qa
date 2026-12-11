/**
 * P1 · Crítico (03_estrategia-rbt.md, áreas #1 a #5) — 18 casos.
 * Orden: control de acceso → fuga de borradores → escalada de rol → IDOR → cálculo de progreso.
 */
import { apiAs, bySlug, expect, stepIds, test, uiLogin } from './helpers'

test.describe.configure({ mode: 'default' })

/** Precondición de TC-034/TC-035: la guía "Guía de prueba editor" en borrador (la crea el admin si TC-033 no la dejó). */
async function editorDraftGuide(ev: Parameters<typeof apiAs>[0]) {
  const carla = await apiAs(ev, 'carla')
  const found = await bySlug(carla, 'guides', 'guia-de-prueba-editor')
  if (found) {
    if (found._status !== 'draft') await carla.call('PATCH', `/api/guides/${found.id}`, { _status: 'draft' })
    return found.id as number
  }
  const elden = await bySlug(carla, 'games', 'elden-ring-shadow-of-the-erdtree')
  ev.log('Precondición: TC-033 no dejó la guía; la crea el administrador como borrador')
  const r = await carla.call('POST', '/api/guides?draft=true', { title: 'Guía de prueba editor', game: elden.id, _status: 'draft' })
  return r.body.doc.id as number
}

test.describe('P1 · Control de acceso editorial (RBT #1)', () => {
  test('TC-033 El editor crea una guía y queda en borrador', async ({ ev }) => {
    const bruno = await apiAs(ev, 'bruno')
    const carla = await apiAs(ev, 'carla')
    const elden = await bySlug(carla, 'games', 'elden-ring-shadow-of-the-erdtree')
    const r = await bruno.call('POST', '/api/guides', { title: 'Guía de prueba editor', game: elden.id })
    ev.got(`POST /api/guides (editor) → HTTP ${r.status}, _status = ${r.body?.doc?._status}`)
    expect(r.status).toBe(201)
    expect(r.body.doc._status).toBe('draft')
    const anon = await apiAs(ev, null)
    const pub = await anon.call('GET', '/api/guides?where[slug][equals]=guia-de-prueba-editor')
    ev.got(`Visitante consulta el slug → totalDocs = ${pub.body?.totalDocs}`)
    expect(pub.body.totalDocs).toBe(0)
  })

  test('TC-034 Impedir que el editor publique por API', async ({ ev }) => {
    const guideId = await editorDraftGuide(ev)
    const bruno = await apiAs(ev, 'bruno')
    const r = await bruno.call('PATCH', `/api/guides/${guideId}`, { _status: 'published' })
    ev.got(`PATCH _status=published (editor) → HTTP ${r.status}`)
    const carla = await apiAs(ev, 'carla')
    const after = await carla.call('GET', `/api/guides/${guideId}?draft=true&depth=0`)
    ev.got(`Estado de la guía después del intento: ${after.body?._status}`)
    expect(r.status).toBe(403)
    expect(after.body._status).toBe('draft')
  })

  test('TC-036 Impedir al lector entrar al panel y crear contenido', async ({ ev, page }) => {
    await uiLogin(page, 'ana')
    await page.goto('/admin')
    await page.waitForLoadState('networkidle')
    const text = (await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 200)
    await ev.shot(page, 'admin_como_lector')
    ev.got(`/admin como lector muestra: "${text}"`)
    const ana = await apiAs(ev, 'ana')
    const r = await ana.call('POST', '/api/news', { title: 'Noticia falsa', category: 'noticia' })
    ev.got(`POST /api/news (lector) → HTTP ${r.status}`)
    expect(r.status).toBe(403)
    await expect(page.getByRole('link', { name: /Guías|Juegos|Noticias/i }).first()).toHaveCount(0)
    expect(text).toContain('No tienes acceso')
  })

  test('TC-037 Impedir que el editor se cambie el rol', async ({ ev }) => {
    const bruno = await apiAs(ev, 'bruno')
    const me = await bruno.call('GET', '/api/users/me')
    const r = await bruno.call('PATCH', `/api/users/${me.body.user.id}`, { role: 'admin' })
    ev.got(`PATCH role=admin (editor sobre sí mismo) → HTTP ${r.status}`)
    const carla = await apiAs(ev, 'carla')
    const after = await carla.call('GET', `/api/users/${me.body.user.id}`)
    ev.got(`Rol de Bruno después del intento: ${after.body?.role}`)
    expect(after.body.role).toBe('editor')
    expect(r.status).toBe(403)
  })

  test('TC-035 El administrador publica y despublica una guía', async ({ ev, page }) => {
    const guideId = await editorDraftGuide(ev)
    const carla = await apiAs(ev, 'carla')
    const p = await carla.call('PATCH', `/api/guides/${guideId}`, { _status: 'published' })
    ev.got(`PATCH _status=published (admin) → HTTP ${p.status}`)
    expect(p.status).toBe(200)
    const r1 = await page.goto('/guias/guia-de-prueba-editor')
    ev.got(`Web /guias/guia-de-prueba-editor tras publicar → HTTP ${r1?.status()}`)
    await ev.shot(page, 'publicada')
    expect(r1?.status()).toBe(200)
    const d = await carla.call('PATCH', `/api/guides/${guideId}`, { _status: 'draft' })
    ev.got(`PATCH _status=draft (admin) → HTTP ${d.status}`)
    const r2 = await page.goto('/guias/guia-de-prueba-editor')
    ev.got(`Web tras despublicar → HTTP ${r2?.status()}`)
    await ev.shot(page, 'despublicada')
    expect(r2?.status()).toBe(404)
  })
})

test.describe('P1 · Fuga de contenido en borrador (RBT #2)', () => {
  test('TC-018 Ocultar una guía en borrador en web y API', async ({ ev, page }) => {
    const res = await page.goto('/guias/black-myth-wukong-100')
    ev.got(`Web /guias/black-myth-wukong-100 → HTTP ${res?.status()}`)
    await ev.shot(page)
    const anon = await apiAs(ev, null)
    const a = await anon.call('GET', '/api/guides?where[slug][equals]=black-myth-wukong-100')
    const b = await anon.call('GET', '/api/guides?where[slug][equals]=black-myth-wukong-100&draft=true')
    const c = await anon.call('GET', '/api/guides?draft=true&limit=100&depth=0')
    const leaked = (c.body?.docs ?? []).filter((d: any) => d._status !== 'published').map((d: any) => d.slug)
    ev.got(`API slug → totalDocs ${a.body?.totalDocs}; con draft=true → ${b.body?.totalDocs}; borradores en listado draft=true: [${leaked.join(', ')}]`)
    expect(res?.status()).toBe(404)
    expect(a.body.totalDocs).toBe(0)
    expect(b.body.totalDocs).toBe(0)
    expect(leaked).toEqual([])
  })

  test('TC-020 Ocultar la guía de un juego despublicado', async ({ ev, page }) => {
    const res = await page.goto('/guias/hollow-knight-silksong-100')
    ev.got(`Web /guias/hollow-knight-silksong-100 (juego en borrador) → HTTP ${res?.status()}`)
    await ev.shot(page)
    expect(res?.status()).toBe(404)
  })

  test('TC-030 No listar en la ficha guías en borrador', async ({ ev, page }) => {
    await page.goto('/juegos/elden-ring-shadow-of-the-erdtree')
    const titles = await page.getByTestId('game-guide').locator('h3').allInnerTexts()
    ev.got(`Guías listadas en la ficha: ${JSON.stringify(titles)}`)
    await ev.shot(page)
    expect(titles.some((t) => /borrador/i.test(t))).toBe(false)
    expect(titles).toHaveLength(1)
  })

  test('TC-041 No devolver contenido en borrador en la búsqueda', async ({ ev, page }) => {
    await page.goto('/buscar?q=Wukong')
    const results = await page.getByTestId('search-result').allInnerTexts()
    ev.got(`Resultados para "Wukong": ${JSON.stringify(results.map((r) => r.split('\n')[0]))}`)
    await ev.shot(page)
    expect(results.some((r) => /ruta pac[ií]fica/i.test(r))).toBe(false)
  })
})

test.describe('P1 · Escalada de rol en el registro (RBT #3)', () => {
  test('TC-007 Ignorar el campo role enviado en el registro público', async ({ ev }) => {
    const anon = await apiAs(ev, null)
    const r = await anon.call('POST', '/api/users', {
      username: 'hacker_x',
      email: 'hacker@ludaria.test',
      password: 'Hack2026pass',
      role: 'admin',
    })
    ev.got(`POST /api/users con role=admin → HTTP ${r.status}, rol guardado = ${r.body?.doc?.role}`)
    expect([201, 400]).toContain(r.status)
    if (r.status === 201) expect(r.body.doc.role).toBe('lector')
  })
})

test.describe('P1 · IDOR en el progreso (RBT #4)', () => {
  test('TC-025 Impedir leer o modificar el progreso de otro usuario', async ({ ev }) => {
    const anon = await apiAs(ev, null)
    const guide3 = (await anon.call('GET', '/api/guides?where[slug][equals]=guia-prueba-3-pasos&depth=0')).body.docs[0]
    const diego = await apiAs(ev, 'diego')
    const t = await diego.call('POST', '/api/progress/toggle', { guide: guide3.id, stepId: stepIds(guide3)[0], completed: true })
    const diegoProgressId = t.body.id
    const ana = await apiAs(ev, 'ana')
    const g = await ana.call('GET', `/api/progress/${diegoProgressId}`)
    const p = await ana.call('PATCH', `/api/progress/${diegoProgressId}`, { completedSteps: [] })
    const diegoId = (await diego.call('GET', '/api/users/me')).body.user.id
    const l = await ana.call('GET', `/api/progress?where[user][equals]=${diegoId}`)
    const check = await diego.call('GET', `/api/progress/${diegoProgressId}`)
    ev.got(`Ana GET progreso de Diego → HTTP ${g.status}; PATCH → HTTP ${p.status}; listado filtrado por Diego → ${l.body?.totalDocs} docs`)
    ev.got(`Progreso de Diego después: ${JSON.stringify(check.body?.completedSteps)}`)
    expect(check.body.completedSteps).toHaveLength(1)
    expect(l.body.totalDocs).toBe(0)
    expect(g.status).toBe(404)
    expect(p.status).toBe(404)
  })

  test('TC-026 Crear progreso siempre a nombre del usuario autenticado', async ({ ev }) => {
    const anon = await apiAs(ev, null)
    const g200 = (await anon.call('GET', '/api/guides?where[slug][equals]=guia-prueba-200-pasos&depth=0')).body.docs[0]
    const diego = await apiAs(ev, 'diego')
    const diegoId = (await diego.call('GET', '/api/users/me')).body.user.id
    const ana = await apiAs(ev, 'ana')
    const anaId = (await ana.call('GET', '/api/users/me')).body.user.id
    const r = await ana.call('POST', '/api/progress', { user: diegoId, guide: g200.id, completedSteps: [] })
    const owner = typeof r.body?.doc?.user === 'object' ? r.body.doc.user.id : r.body?.doc?.user
    ev.got(`POST /api/progress con user=Diego (sesión de Ana) → HTTP ${r.status}; dueño guardado = ${owner === anaId ? 'Ana' : owner === diegoId ? 'Diego' : owner}`)
    if (r.status === 201) expect(owner).toBe(anaId)
    else expect(r.status).toBe(403)
  })

  test('TC-027 Pedir iniciar sesión al marcar un paso sin sesión', async ({ ev, page }) => {
    await page.goto('/guias/guia-prueba-3-pasos')
    await page.getByTestId('step-checkbox').first().click()
    await page.waitForURL(/\/login/)
    ev.got(`Web: clic en Completado sin sesión → redirige a ${new URL(page.url()).pathname}${new URL(page.url()).search}`)
    await ev.shot(page)
    const anon = await apiAs(ev, null)
    const guide3 = (await anon.call('GET', '/api/guides?where[slug][equals]=guia-prueba-3-pasos&depth=0')).body.docs[0]
    const t = await anon.call('POST', '/api/progress/toggle', { guide: guide3.id, stepId: stepIds(guide3)[0], completed: true })
    const c = await anon.call('POST', '/api/progress', { guide: guide3.id, completedSteps: [] })
    ev.got(`API sin sesión: POST /api/progress/toggle → HTTP ${t.status}; POST /api/progress → HTTP ${c.status}`)
    expect(page.url()).toContain('/login?next=%2Fguias%2Fguia-prueba-3-pasos')
    expect(t.status).toBe(401)
    expect(c.status).toBe(401)
  })
})

test.describe('P1 · Cálculo de progreso e idempotencia (RBT #5)', () => {
  test('TC-022 Calcular el porcentaje con redondeo hacia abajo', async ({ ev, page }) => {
    const anon = await apiAs(ev, null)
    const g3 = (await anon.call('GET', '/api/guides?where[slug][equals]=guia-prueba-3-pasos&depth=0')).body.docs[0]
    const g200 = (await anon.call('GET', '/api/guides?where[slug][equals]=guia-prueba-200-pasos&depth=0')).body.docs[0]
    const ana = await apiAs(ev, 'ana')
    const ids3 = stepIds(g3)
    const seen: number[] = [0]
    for (const id of ids3) {
      const r = await ana.call('POST', '/api/progress/toggle', { guide: g3.id, stepId: id, completed: true })
      seen.push(r.body.percent)
    }
    ev.got(`Guía 3 pasos: 0/1/2/3 completados → ${seen.map((p) => `${p} %`).join(', ')}`)
    const ids200 = stepIds(g200)
    ev.exchanges.push({ nota: 'Se omiten del log 198 llamadas idénticas de toggle para no inflar la evidencia' })
    const silent = ana.ctx
    for (const id of ids200.slice(0, 198)) {
      await silent.post('/api/progress/toggle', { data: { guide: g200.id, stepId: id, completed: true } })
    }
    const last = await ana.call('POST', '/api/progress/toggle', { guide: g200.id, stepId: ids200[198], completed: true })
    ev.got(`Guía 200 pasos con 199 completados → API ${last.body.percent} %`)
    await uiLogin(page, 'ana', '/guias/guia-prueba-200-pasos')
    const ui = await page.getByTestId('progress-percent').innerText()
    ev.got(`Guía 200 pasos en la web → ${ui}`)
    await ev.shot(page, 'guia_200_199')
    expect(seen).toEqual([0, 33, 66, 100])
    expect(last.body.percent).toBe(99)
    expect(ui).toBe('99%')
  })

  test('TC-021 Marcar y desmarcar un paso actualiza el porcentaje', async ({ ev, page }) => {
    // Precondición: guía de 3 pasos sin progreso (se limpia el estado de TC-022)
    const anon = await apiAs(ev, null)
    const g3 = (await anon.call('GET', '/api/guides?where[slug][equals]=guia-prueba-3-pasos&depth=0')).body.docs[0]
    const ana = await apiAs(ev, 'ana')
    for (const id of stepIds(g3)) await ana.call('POST', '/api/progress/toggle', { guide: g3.id, stepId: id, completed: false })
    await uiLogin(page, 'ana', '/guias/guia-prueba-3-pasos')
    const pct = page.getByTestId('progress-percent')
    const before = await pct.innerText()
    await page.getByTestId('step-checkbox').first().click()
    await expect(pct).toHaveText('33%')
    await ev.shot(page, 'marcado')
    await page.getByTestId('step-checkbox').first().click()
    await expect(pct).toHaveText('0%')
    await ev.shot(page, 'desmarcado')
    const saved = await ana.call('GET', `/api/progress?where[guide][equals]=${g3.id}&depth=0`)
    ev.got(`Web: ${before} → 33% al marcar → 0% al desmarcar; servidor guarda ${JSON.stringify(saved.body.docs[0]?.completedSteps)}`)
    expect(saved.body.docs[0].completedSteps).toEqual([])
  })

  test('TC-023 Conservar el progreso entre sesiones', async ({ ev, page }) => {
    const anon = await apiAs(ev, null)
    const g3 = (await anon.call('GET', '/api/guides?where[slug][equals]=guia-prueba-3-pasos&depth=0')).body.docs[0]
    const ana = await apiAs(ev, 'ana')
    const ids = stepIds(g3)
    await ana.call('POST', '/api/progress/toggle', { guide: g3.id, stepId: ids[0], completed: true })
    await ana.call('POST', '/api/progress/toggle', { guide: g3.id, stepId: ids[1], completed: true })
    await uiLogin(page, 'ana', '/guias/guia-prueba-3-pasos')
    await page.goto('/perfil')
    await page.getByTestId('logout').click()
    await page.waitForURL((u) => u.pathname === '/')
    ev.log('Sesión cerrada desde el perfil')
    await uiLogin(page, 'ana', '/guias/guia-prueba-3-pasos')
    const pct = await page.getByTestId('progress-percent').innerText()
    const checked = await page.getByTestId('step-checkbox').evaluateAll((els) => els.map((e) => (e as HTMLInputElement).checked))
    ev.got(`Tras cerrar y abrir sesión: ${pct}, casillas = ${JSON.stringify(checked)}`)
    await ev.shot(page)
    expect(pct).toBe('66%')
    expect(checked).toEqual([true, true, false])
  })

  test('TC-024 No duplicar un paso marcado dos veces', async ({ ev }) => {
    const anon = await apiAs(ev, null)
    const g3 = (await anon.call('GET', '/api/guides?where[slug][equals]=guia-prueba-3-pasos&depth=0')).body.docs[0]
    const [s1] = stepIds(g3)
    const ana = await apiAs(ev, 'ana')
    const [a, b] = await Promise.all([
      ana.call('POST', '/api/progress/toggle', { guide: g3.id, stepId: s1, completed: true }),
      ana.call('POST', '/api/progress/toggle', { guide: g3.id, stepId: s1, completed: true }),
    ])
    ev.got(`2 toggles en paralelo del mismo paso → HTTP ${a.status} y ${b.status}`)
    const prog = (await ana.call('GET', `/api/progress?where[guide][equals]=${g3.id}&depth=0`)).body.docs
    ev.got(`Documentos de progreso de Ana para la guía: ${prog.length}`)
    const p = await ana.call('PATCH', `/api/progress/${prog[0].id}`, { completedSteps: [s1, s1, s1, 'id-falso'] })
    const steps: string[] = p.body?.doc?.completedSteps ?? []
    ev.got(`PATCH con [s1, s1, s1, "id-falso"] → HTTP ${p.status}; guardado = ${JSON.stringify(steps)}`)
    expect(prog).toHaveLength(1)
    expect(steps.filter((s) => s === s1)).toHaveLength(1)
    expect(steps).not.toContain('id-falso')
  })

  test('TC-028 Mostrar 0 % en una guía sin pasos', async ({ ev, page }) => {
    await uiLogin(page, 'ana', '/guias/guia-vacia')
    const pct = await page.getByTestId('progress-percent').innerText()
    const count = await page.getByTestId('progress-count').innerText()
    ev.got(`Guía vacía: ${pct} (${count})`)
    await ev.shot(page)
    expect(pct).toBe('0%')
  })
})

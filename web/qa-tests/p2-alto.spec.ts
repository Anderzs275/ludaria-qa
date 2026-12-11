/**
 * P2 · Alto (03_estrategia-rbt.md, áreas #6 a #9) — 15 casos.
 * Orden: XSS → perdibles → búsqueda → autenticación y bloqueo.
 */
import { ACC, apiAs, bySlug, expect, test } from './helpers'

test.describe.configure({ mode: 'default' })

test.describe('P2 · XSS en contenido y búsqueda (RBT #6)', () => {
  test('TC-019 Mostrar como texto un script guardado en un paso', async ({ ev, page }) => {
    const carla = await apiAs(ev, 'carla')
    const elden = await bySlug(carla, 'games', 'elden-ring-shadow-of-the-erdtree')
    const payload = '<img src=x onerror=alert(1)>'
    const c = await carla.call('POST', '/api/guides', {
      title: 'Guía XSS QA',
      slug: 'guia-xss-qa',
      game: elden.id,
      _status: 'published',
      chapters: [{ title: 'Capítulo XSS', steps: [{ title: 'Paso con script', description: payload }] }],
    })
    ev.log(`Precondición: guía publicada con descripción maliciosa → HTTP ${c.status}`)
    if (c.status !== 201) throw new Error(`BLOCKED: no se pudo preparar la guía con XSS (HTTP ${c.status})`)
    let dialog = false
    page.on('dialog', () => (dialog = true))
    await page.goto('/guias/guia-xss-qa')
    await page.waitForTimeout(1500)
    const desc = await page.getByTestId('step-description').first().innerText()
    ev.got(`Texto mostrado: "${desc}"; diálogo alert ejecutado: ${dialog}`)
    await ev.shot(page)
    expect(dialog).toBe(false)
    expect(desc).toContain(payload)
  })

  test('TC-043 Mostrar como texto un script en el término de búsqueda', async ({ ev, page }) => {
    let dialog = false
    page.on('dialog', () => (dialog = true))
    await page.goto('/buscar?q=' + encodeURIComponent('<script>alert(1)</script>'))
    await page.waitForTimeout(1000)
    const term = (await page.getByTestId('search-term').textContent()) ?? ''
    ev.got(`Término mostrado: ${term}; diálogo alert ejecutado: ${dialog}`)
    await ev.shot(page)
    expect(dialog).toBe(false)
    expect(term).toContain('<script>alert(1)</script>')
  })
})

test.describe('P2 · Alertas de perdibles y orden de pasos (RBT #7)', () => {
  test('TC-016 Mostrar la alerta de perdible antes del contenido del paso', async ({ ev, page }) => {
    await page.goto('/guias/elden-ring-shadow-erdtree-100?cap=2')
    const step = page.getByTestId('step').filter({ hasText: 'El encuentro con Freyja y Ansbach' })
    await expect(step.getByTestId('missable-badge')).toBeVisible()
    await expect(step.getByTestId('missable-alert')).toBeVisible()
    const alertBeforeDesc = await step.evaluate((el) => {
      const a = el.querySelector('[data-testid="missable-alert"]')!
      const d = el.querySelector('[data-testid="step-description"]')!
      return Boolean(a.compareDocumentPosition(d) & Node.DOCUMENT_POSITION_FOLLOWING)
    })
    const idx = await page.getByTestId('index-missables').allInnerTexts()
    ev.got(`Badge y alerta visibles; alerta antes de la descripción: ${alertBeforeDesc}; contador en índice: ${JSON.stringify(idx)}`)
    await step.screenshot({ path: `${ev.dir}/paso_perdible.png` })
    await ev.shot(page)
    expect(alertBeforeDesc).toBe(true)
    expect(idx).toEqual(['1 perdible'])
  })

  test('TC-015 Mostrar la guía publicada con índice y pasos ordenados', async ({ ev, page }) => {
    await page.goto('/guias/elden-ring-shadow-erdtree-100')
    const title = await page.getByTestId('guide-title').innerText()
    const index = await page.getByTestId('index-item').allInnerTexts()
    const steps = await page.getByTestId('step').locator('h3').allInnerTexts()
    ev.got(`Título: ${title}`)
    ev.got(`Índice: ${JSON.stringify(index.map((i) => i.replace(/\s+/g, ' ')))}`)
    ev.got(`Pasos del capítulo 1: ${JSON.stringify(steps)}`)
    await ev.shot(page)
    expect(title).toMatch(/ELDEN RING/i)
    await expect(page.getByTestId('guide-summary')).not.toBeEmpty()
    expect(index).toHaveLength(3)
    expect(index[0]).toMatch(/3 pasos/)
    expect(steps.map((s) => s.match(/PASO (\d+)/i)?.[1])).toEqual(['1', '2', '3'])
    expect(steps[0]).toMatch(/Mohg/i)
  })

  test('TC-017 Respetar los extremos de la navegación entre capítulos', async ({ ev, page }) => {
    await page.goto('/guias/elden-ring-shadow-erdtree-100?cap=1')
    const prev1 = await page.getByTestId('prev-chapter').count()
    const next1 = await page.getByTestId('next-chapter').count()
    await ev.shot(page, 'capitulo_1')
    await page.goto('/guias/elden-ring-shadow-erdtree-100?cap=3')
    const prev3 = await page.getByTestId('prev-chapter').count()
    const next3 = await page.getByTestId('next-chapter').count()
    await ev.shot(page, 'capitulo_3')
    ev.got(`Cap. 1: anterior=${prev1}, siguiente=${next1}; Cap. 3: anterior=${prev3}, siguiente=${next3}`)
    expect([prev1, next1, prev3, next3]).toEqual([0, 1, 1, 0])
  })
})

test.describe('P2 · Búsqueda (RBT #8)', () => {
  test('TC-040 Encontrar resultados sin importar tildes ni mayúsculas', async ({ ev, page }) => {
    const found: Record<string, boolean> = {}
    for (const q of ['pokemon', 'POKÉMON', 'Pokémon']) {
      await page.goto('/buscar?q=' + encodeURIComponent(q))
      const r = await page.getByTestId('search-result').allInnerTexts()
      found[q] = r.some((x) => /Pokémon Leyendas Z-A: guía del 100%/i.test(x))
      ev.log(`q=${q} → ${r.length} resultados`)
    }
    await ev.shot(page)
    ev.got(`Guía encontrada: ${JSON.stringify(found)}`)
    expect(Object.values(found)).toEqual([true, true, true])
  })

  test('TC-044 No devolver todo el catálogo con inyección o comodines', async ({ ev, page }) => {
    const out: Record<string, string> = {}
    for (const q of ["' OR 1=1 --", '%', '_']) {
      const res = await page.goto('/buscar?q=' + encodeURIComponent(q))
      const n = await page.getByTestId('search-result').count()
      out[q] = `HTTP ${res?.status()}, ${n} resultados`
      await ev.shot(page, `q_${q === '%' ? 'porcentaje' : q === '_' ? 'guion_bajo' : 'sqli'}`)
    }
    ev.got(`Resultados: ${JSON.stringify(out)}`)
    for (const v of Object.values(out)) {
      expect(v).toMatch(/HTTP 200/)
      expect(v).toMatch(/, 0 resultados/)
    }
  })

  test('TC-042 Validar la longitud del término de búsqueda', async ({ ev, page }) => {
    const r: Record<string, string> = {}
    for (const [k, q] of [['1', 'e'], ['2', 'el'], ['100', 'x'.repeat(100)], ['101', 'x'.repeat(101)]] as const) {
      await page.goto('/buscar?q=' + q)
      const hint = await page.getByTestId('search-hint').count()
      const term = ((await page.getByTestId('search-term').textContent()) ?? '').replace(/[«»]/g, '')
      r[k] = `aviso=${hint > 0}, término mostrado de ${term.length} caracteres`
    }
    await ev.shot(page)
    ev.got(JSON.stringify(r))
    expect(r['1']).toMatch(/aviso=true/)
    expect(r['2']).toMatch(/aviso=false/)
    expect(r['100']).toMatch(/aviso=false, término mostrado de 100/)
    expect(r['101']).toMatch(/aviso=false, término mostrado de 100/)
  })

  test('TC-045 Mostrar el estado vacío sin resultados', async ({ ev, page }) => {
    await page.goto('/buscar?q=zzqxjuego')
    const t = await page.getByTestId('search-empty').innerText()
    ev.got(`Mensaje: "${t}"`)
    await ev.shot(page)
    expect(t).toBe('No encontramos resultados para «zzqxjuego»')
  })
})

test.describe('P2 · Autenticación y bloqueo (RBT #9)', () => {
  let genericMsg = ''

  test('TC-011 Bloquear la cuenta al quinto intento fallido', async ({ ev }) => {
    const anon = await apiAs(ev, null)
    const bad = { email: ACC.diego.email, password: 'Diego2026mala' }
    for (let i = 1; i <= 4; i++) await anon.call('POST', '/api/users/login', bad)
    const ok4 = await anon.call('POST', '/api/users/login', ACC.diego)
    ev.got(`Tras 4 fallos, login correcto → HTTP ${ok4.status}`)
    await anon.call('POST', '/api/users/logout')
    const codes: number[] = []
    for (let i = 1; i <= 5; i++) codes.push((await anon.call('POST', '/api/users/login', bad)).status)
    const ok5 = await anon.call('POST', '/api/users/login', ACC.diego)
    ev.got(`5 fallos → ${JSON.stringify(codes)}; login correcto después → HTTP ${ok5.status} "${ok5.body?.errors?.[0]?.message ?? ''}"`)
    expect(ok4.status).toBe(200)
    expect(ok5.status).not.toBe(200)
  })

  test('TC-012 Rechazar la contraseña correcta durante el bloqueo', async ({ ev, page }) => {
    const anon = await apiAs(ev, null)
    const r = await anon.call('POST', '/api/users/login', ACC.diego)
    const wrong = await anon.call('POST', '/api/users/login', { email: ACC.ana.email, password: 'Ana2026mala' })
    genericMsg = wrong.body?.errors?.[0]?.message
    const lockedMsg = r.body?.errors?.[0]?.message
    ev.got(`Login correcto con cuenta bloqueada → HTTP ${r.status}: "${lockedMsg}"`)
    ev.got(`Mensaje genérico de credenciales erróneas: "${genericMsg}"`)
    await page.goto('/login')
    await page.getByLabel('Correo').fill(ACC.diego.email)
    await page.getByLabel('Contraseña').fill(ACC.diego.password)
    await page.getByTestId('auth-submit').click()
    const ui = await page.getByTestId('auth-error').innerText()
    ev.got(`Web muestra: "${ui}"`)
    await ev.shot(page)
    expect([401, 423]).toContain(r.status)
    expect(ui).toBe('Correo o contraseña incorrectos')
    expect(lockedMsg).toBe(genericMsg)
  })

  test('TC-010 Mostrar el mismo mensaje con correo inexistente o contraseña errónea', async ({ ev, page }) => {
    const anon = await apiAs(ev, null)
    const a = await anon.call('POST', '/api/users/login', { email: ACC.ana.email, password: 'Ana2026mala' })
    const b = await anon.call('POST', '/api/users/login', { email: 'noexiste@ludaria.test', password: 'Ana2026mala' })
    ev.got(`Contraseña errónea → HTTP ${a.status} "${a.body?.errors?.[0]?.message}"; correo inexistente → HTTP ${b.status} "${b.body?.errors?.[0]?.message}"`)
    await page.goto('/login')
    await page.getByLabel('Correo').fill('noexiste@ludaria.test')
    await page.getByLabel('Contraseña').fill('Ana2026mala')
    await page.getByTestId('auth-submit').click()
    const ui = await page.getByTestId('auth-error').innerText()
    ev.got(`Web muestra: "${ui}"`)
    await ev.shot(page)
    expect(a.status).toBe(401)
    expect(b.status).toBe(401)
    expect(a.body.errors[0].message).toBe(b.body.errors[0].message)
    expect(ui).toBe('Correo o contraseña incorrectos')
  })

  test('TC-014 Impedir inyección SQL en el login', async ({ ev }) => {
    const anon = await apiAs(ev, null)
    const r = await anon.call('POST', '/api/users/login', { email: "' OR 1=1 --", password: "' OR '1'='1" })
    ev.got(`Login con inyección → HTTP ${r.status}; token entregado: ${Boolean(r.body?.token)}`)
    expect([400, 401]).toContain(r.status)
    expect(r.body?.token).toBeFalsy()
  })

  test('TC-009 Iniciar sesión con credenciales correctas', async ({ ev }) => {
    const anon = await apiAs(ev, null)
    const r = await anon.call('POST', '/api/users/login', ACC.ana)
    const me = await anon.call('GET', '/api/users/me')
    ev.got(`Login de Ana → HTTP ${r.status}, token: ${r.body?.token ? '*** (presente)' : 'ausente'}; /me → ${me.body?.user?.email}`)
    expect(r.status).toBe(200)
    expect(me.body.user.email).toBe(ACC.ana.email)
  })

  test('TC-013 Invalidar la sesión al cerrar sesión', async ({ ev }) => {
    const ana = await apiAs(ev, 'ana')
    const anon = await apiAs(ev, null)
    const g3 = (await anon.call('GET', '/api/guides?where[slug][equals]=guia-prueba-3-pasos&depth=0')).body.docs[0]
    const out = await ana.call('POST', '/api/users/logout')
    const me = await ana.call('GET', '/api/users/me')
    const t = await ana.call('POST', '/api/progress/toggle', { guide: g3.id, stepId: 'x', completed: true })
    ev.got(`Logout → HTTP ${out.status}; /me → user = ${me.body?.user ?? null}; toggle → HTTP ${t.status}`)
    expect(me.body.user).toBeNull()
    expect(t.status).toBe(401)
  })
})

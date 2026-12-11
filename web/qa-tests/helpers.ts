import fs from 'node:fs'
import path from 'node:path'
import { test as base, expect, request as pwRequest, type APIRequestContext, type Page } from '@playwright/test'

import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
export const BASE = process.env.QA_BASE_URL ?? 'http://localhost:3000'
export const EVID = path.resolve(__dirname, '../../resultados_qa/evidencias')
export const RESULTS = path.resolve(__dirname, '../../resultados_qa/evidencias/_resultados.jsonl')

export const ACC = {
  ana: { email: 'lector.ana@ludaria.test', password: 'Ana2026pass' },
  diego: { email: 'lector.diego@ludaria.test', password: 'Diego2026pass' },
  bruno: { email: 'editor.bruno@ludaria.test', password: 'Bruno2026pass' },
  carla: { email: 'admin.carla@ludaria.test', password: 'Carla2026pass' },
}

// ---------- anonimización (regla 2 de la skill) ----------
const JWT = /eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/g
export function mask(v: unknown): unknown {
  if (typeof v === 'string') return v.replace(JWT, '***')
  if (Array.isArray(v)) return v.map(mask)
  if (v && typeof v === 'object') {
    return Object.fromEntries(
      Object.entries(v as Record<string, unknown>).map(([k, val]) =>
        /password|token|hash|salt|cookie|authorization/i.test(k) ? [k, '***'] : [k, mask(val)],
      ),
    )
  }
  return v
}
const trim = (v: unknown) => {
  const s = JSON.stringify(v)
  return s && s.length > 4000 ? `${s.slice(0, 4000)}… [truncado]` : v
}

// ---------- evidencia por caso ----------
export class Evidence {
  exchanges: unknown[] = []
  logs: string[] = []
  obtained: string[] = []
  constructor(public tc: string) {}
  get dir() {
    const d = path.join(EVID, this.tc)
    fs.mkdirSync(d, { recursive: true })
    return d
  }
  log(msg: string) {
    this.logs.push(`[${new Date().toISOString()}] ${msg}`)
  }
  got(msg: string) {
    this.obtained.push(msg)
    this.log(`OBTENIDO: ${msg}`)
  }
  async shot(page: Page, name = 'captura') {
    const file = path.join(this.dir, `${name}.png`)
    await page.screenshot({ path: file, fullPage: false })
    this.log(`Captura guardada: ${name}.png`)
  }
}

export type Api = {
  call: (method: string, url: string, body?: unknown) => Promise<{ status: number; body: any }>
  ctx: APIRequestContext
}

export async function apiAs(ev: Evidence, who: keyof typeof ACC | null, label = who ?? 'anonimo'): Promise<Api> {
  const ctx = await pwRequest.newContext({ baseURL: BASE })
  let token: string | null = null
  const call = async (method: string, url: string, body?: unknown) => {
    const t0 = Date.now()
    const headers: Record<string, string> = {}
    if (body !== undefined) headers['Content-Type'] = 'application/json'
    // La API REST de Payload no acepta la cookie sin cabecera Origin (protección CSRF);
    // un cliente de API se autentica con el JWT en Authorization.
    if (token) headers.Authorization = `JWT ${token}`
    const res = await ctx.fetch(url, {
      method,
      data: body === undefined ? undefined : body,
      headers,
      failOnStatusCode: false,
    })
    const text = await res.text()
    let parsed: any = text
    try {
      parsed = JSON.parse(text)
    } catch {
      parsed = text.length > 600 ? `${text.slice(0, 600)}… [HTML truncado]` : text
    }
    ev.exchanges.push({
      actor: label,
      request: { method, url, body: mask(body) },
      response: { status: res.status(), ms: Date.now() - t0, body: trim(mask(parsed)) },
    })
    ev.log(`${label} ${method} ${url} → HTTP ${res.status()}`)
    if (url.startsWith('/api/users/login') && res.status() === 200 && parsed?.token) token = parsed.token
    return { status: res.status(), body: parsed }
  }
  if (who) {
    const r = await call('POST', '/api/users/login', ACC[who])
    if (r.status !== 200) ev.log(`AVISO: login de ${who} devolvió ${r.status}`)
  }
  const raw = {
    post: (url: string, opts: { data: unknown }) =>
      ctx.post(url, { data: opts.data, headers: token ? { Authorization: `JWT ${token}` } : {} }),
  }
  return { call, ctx: raw as unknown as APIRequestContext }
}

export async function uiLogin(page: Page, who: keyof typeof ACC, next = '/perfil') {
  await page.goto(`/login?next=${encodeURIComponent(next)}`)
  await page.getByLabel('Correo').fill(ACC[who].email)
  await page.getByLabel('Contraseña').fill(ACC[who].password)
  await page.getByTestId('auth-submit').click()
  await page.waitForURL((u) => !u.pathname.startsWith('/login'))
}

/** Busca un documento por slug como administrador (incluye borradores). */
export async function bySlug(api: Api, collection: string, slug: string) {
  const r = await api.call('GET', `/api/${collection}?where[slug][equals]=${slug}&draft=true&depth=0&limit=1`)
  return r.body?.docs?.[0]
}

export const stepIds = (guide: any): string[] =>
  (guide?.chapters ?? []).flatMap((c: any) => (c.steps ?? []).map((s: any) => String(s.id)))

// ---------- fixture: abre y cierra la evidencia de cada TC ----------
export const test = base.extend<{ ev: Evidence }>({
  ev: async ({ page }, use, testInfo) => {
    const tc = testInfo.title.split(' ')[0]
    const prio = testInfo.titlePath.find((t) => /^P\d/.test(t))?.slice(0, 2) ?? ''
    const ev = new Evidence(tc)
    page.on('console', (m) => ev.log(`[consola ${m.type()}] ${m.text()}`))
    page.on('dialog', (d) => {
      ev.log(`[DIALOGO JS] ${d.type()}: ${d.message()}`)
      void d.dismiss()
    })
    const t0 = Date.now()
    await use(ev)
    const status =
      testInfo.status === 'passed' ? 'PASSED' : testInfo.status === 'skipped' ? 'SKIPPED' : testInfo.errors.some((e) => /BLOCKED/.test(e.message ?? '')) ? 'BLOCKED' : 'FAILED'
    const error = testInfo.errors.map((e) => (e.message ?? '').replace(/\u001b\[[0-9;]*m/g, '')).join('\n')
    if (status === 'FAILED' && !page.isClosed() && page.url() !== 'about:blank') {
      await ev.shot(page, 'captura_fallo').catch(() => {})
    }
    fs.writeFileSync(path.join(ev.dir, 'request_response.json'), JSON.stringify(ev.exchanges, null, 2))
    fs.writeFileSync(path.join(ev.dir, 'consola_logs.txt'), [...ev.logs, ...(error ? ['', 'ERROR DE ASERCIÓN:', error] : [])].join('\n'))
    const resumen = [
      `# ${testInfo.title}`,
      '',
      `| Campo | Valor |`,
      `|---|---|`,
      `| Prioridad | ${prio} |`,
      `| Estado | **${status}** |`,
      `| Duración | ${((Date.now() - t0) / 1000).toFixed(2)} s |`,
      `| Fecha | ${new Date().toISOString()} |`,
      `| Entorno | ${BASE} |`,
      '',
      '## Resultado obtenido',
      ...ev.obtained.map((o) => `- ${o}`),
      ...(error ? ['', '## Error de aserción', '```text', error.slice(0, 3000), '```'] : []),
      '',
      '## Archivos',
      ...fs.readdirSync(ev.dir).map((f) => `- \`${f}\``),
    ].join('\n')
    fs.writeFileSync(path.join(ev.dir, 'captura_o_resumen.md'), resumen)
    fs.appendFileSync(
      RESULTS,
      JSON.stringify({ id: tc, title: testInfo.title, prio, status, ms: Date.now() - t0, obtained: ev.obtained, error: error.slice(0, 1500) }) + '\n',
    )
  },
})

export { expect }

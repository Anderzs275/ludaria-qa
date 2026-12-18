/**
 * P4 · Bajo (03_estrategia-rbt.md, área #14) — smoke de rendimiento, requisito RT-07.
 *
 * Criterios (fijados en HU-refinadas.md antes de medir):
 *   - Páginas públicas: LCP ≤ 2,5 s, mediana de 3 corridas de Lighthouse en escritorio.
 *   - API: p95 ≤ 500 ms por endpoint.
 * El perfil móvil de Lighthouse (CPU y red limitadas) se mide solo como dato informativo.
 *
 * Uso, desde web/:  npm run seed; npm run build; npm run start
 *                   node qa-tests/p4-rendimiento.mjs
 */
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const BASE = 'http://localhost:3000'
const LIGHTHOUSE = 'lighthouse@12'
const LCP_MAX = 2500
const API_MAX = 500
const RUNS = 3
const here = path.dirname(fileURLToPath(import.meta.url))
const OUT = path.resolve(here, '../../resultados_qa/evidencias/SMOKE-P4')
fs.rmSync(OUT, { recursive: true, force: true })
fs.mkdirSync(OUT, { recursive: true })

const logs = []
const log = (m) => {
  const l = `[${new Date().toISOString()}] ${m}`
  logs.push(l)
  console.log(l)
}
const round = (n, d = 0) => Number(n.toFixed(d))

// ---------------------------------------------------------------- Lighthouse
const PAGES = [
  ['portada', '/'],
  ['guia', '/guias/elden-ring-shadow-erdtree-100'],
  ['guia_200_pasos', '/guias/guia-prueba-200-pasos'],
  ['ficha', '/juegos/elden-ring-shadow-of-the-erdtree'],
]
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lh-'))

function lighthouse(name, url, mode, run) {
  const base = path.join(tmp, `${name}_${mode}_${run}`)
  const args = [
    '-y', LIGHTHOUSE, BASE + url, '--only-categories=performance', '--quiet',
    '--output=json', '--output=html', `--output-path="${base}"`,
    '--chrome-flags="--headless=new"', ...(mode === 'escritorio' ? ['--preset=desktop'] : []),
  ]
  const r = spawnSync('npx', args, {
    shell: true, encoding: 'utf8',
  })
  // En Windows, Lighthouse puede salir con error al borrar su perfil temporal: manda el reporte, no el código.
  const json = `${base}.report.json`
  if (!fs.existsSync(json)) throw new Error(`BLOCKED: Lighthouse no generó reporte de ${url}: ${r.stderr}`)
  const rep = JSON.parse(fs.readFileSync(json, 'utf8'))
  if (rep.runtimeError) throw new Error(`BLOCKED: ${url}: ${rep.runtimeError.message}`)
  const a = rep.audits
  return {
    version: rep.lighthouseVersion,
    html: `${base}.report.html`,
    lcp: round(a['largest-contentful-paint'].numericValue),
    fcp: round(a['first-contentful-paint'].numericValue),
    tbt: round(a['total-blocking-time'].numericValue),
    cls: round(a['cumulative-layout-shift'].numericValue, 3),
    ttfb: round(a['server-response-time'].numericValue),
    score: round(rep.categories.performance.score * 100),
  }
}

const pages = []
let version = ''
for (const mode of ['escritorio', 'movil']) {
  for (const [name, url] of PAGES) {
    const runs = []
    for (let i = 1; i <= RUNS; i++) {
      const m = lighthouse(name, url, mode, i)
      version = m.version
      runs.push(m)
      log(`Lighthouse ${mode} ${url} corrida ${i} → LCP ${m.lcp} ms, TBT ${m.tbt} ms, CLS ${m.cls}, puntaje ${m.score}`)
    }
    const median = [...runs].sort((a, b) => a.lcp - b.lcp)[Math.floor(RUNS / 2)]
    if (mode === 'escritorio') fs.copyFileSync(median.html, path.join(OUT, `lighthouse_${name}.html`))
    const clean = ({ html, version, ...m }) => m
    pages.push({ name, url, mode, median: clean(median), runs: runs.map(clean), ok: median.lcp <= LCP_MAX })
  }
}

// ---------------------------------------------------------------- API
const post = (url, body, token) =>
  fetch(BASE + url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `JWT ${token}` } : {}) },
    body: JSON.stringify(body),
  })
// Cuenta semilla local (src/seed.ts); ni la contraseña ni el token se escriben en la evidencia.
const ana = { email: 'lector.ana@ludaria.test', password: 'Ana2026pass' }
const token = (await (await post('/api/users/login', ana)).json()).token
const g200 = (await (await fetch(`${BASE}/api/guides?where[slug][equals]=guia-prueba-200-pasos&depth=0`)).json()).docs[0]
const steps = g200.chapters.flatMap((c) => c.steps.map((s) => s.id))

const ENDPOINTS = [
  ['GET /api/guides (listado)', 100, () => fetch(`${BASE}/api/guides`)],
  ['GET /api/guides (guía de 200 pasos)', 100, () => fetch(`${BASE}/api/guides?where[slug][equals]=guia-prueba-200-pasos`)],
  ['GET /api/games (listado)', 100, () => fetch(`${BASE}/api/games`)],
  ['GET /api/news (listado)', 100, () => fetch(`${BASE}/api/news`)],
  ['POST /api/progress/toggle (200 pasos)', 100, (i) => post('/api/progress/toggle', { guide: g200.id, stepId: steps[i % 200], completed: true }, token)],
  ['POST /api/users/login', 30, () => post('/api/users/login', ana)],
]
const api = []
for (const [name, n, call] of ENDPOINTS) {
  for (let i = 0; i < 5; i++) await (await call(i)).arrayBuffer() // calentamiento, no se mide
  const ms = []
  const codes = {}
  for (let i = 0; i < n; i++) {
    const t0 = performance.now()
    const r = await call(i)
    await r.arrayBuffer()
    ms.push(performance.now() - t0)
    codes[r.status] = (codes[r.status] ?? 0) + 1
  }
  const s = [...ms].sort((a, b) => a - b)
  const pct = (p) => round(s[Math.ceil((p / 100) * n) - 1], 1)
  const allOk = Object.keys(codes).every((c) => c === '200')
  const e = { name, n, codes, p50: pct(50), p95: pct(95), max: round(s[n - 1], 1), ok: allOk && pct(95) <= API_MAX }
  api.push(e)
  log(`API ${name}: n=${n} HTTP ${JSON.stringify(codes)} p50 ${e.p50} ms, p95 ${e.p95} ms, máx ${e.max} ms`)
}

// ---------------------------------------------------------------- Evidencia
const desktop = pages.filter((p) => p.mode === 'escritorio')
const status = [...desktop, ...api].every((x) => x.ok) ? 'PASSED' : 'FAILED'
const env = {
  fecha: new Date().toISOString(), base: BASE, modo: 'producción (next build + next start)', lighthouse: version,
  node: process.version, cpu: os.cpus()[0].model.trim(), ram_gb: round(os.totalmem() / 2 ** 30),
}
const result = { id: 'SMOKE-P4', prio: 'P4', requisito: 'RT-07', status, criterios: { lcp_ms: LCP_MAX, api_p95_ms: API_MAX }, env, pages, api }
fs.writeFileSync(path.join(OUT, 'request_response.json'), JSON.stringify(result, null, 2))
fs.writeFileSync(path.join(OUT, 'consola_logs.txt'), logs.join('\n') + '\n')
const mark = (ok) => (ok ? '✅' : '❌')
fs.writeFileSync(path.join(OUT, 'captura_o_resumen.md'), `# SMOKE-P4 · Rendimiento (RT-07)

| Campo | Valor |
|---|---|
| Estado | **${status}** |
| Prioridad | P4 (RBT #14) |
| Fecha | ${env.fecha} |
| Ambiente | ${BASE}, ${env.modo}, Lighthouse ${version}, Node ${env.node} |
| Equipo | ${env.cpu}, ${env.ram_gb} GB de RAM |

## Páginas (criterio: LCP ≤ ${LCP_MAX} ms en escritorio, mediana de ${RUNS})

| Página | Perfil | LCP | FCP | TBT | CLS | Puntaje | Criterio |
|---|---|:-:|:-:|:-:|:-:|:-:|:-:|
${pages.map((p) => `| \`${p.url}\` | ${p.mode} | ${p.median.lcp} ms | ${p.median.fcp} ms | ${p.median.tbt} ms | ${p.median.cls} | ${p.median.score} | ${p.mode === 'escritorio' ? mark(p.ok) : `informativo (${p.ok ? '≤' : '>'} 2,5 s)`} |`).join('\n')}

## API (criterio: p95 ≤ ${API_MAX} ms)

| Endpoint | Muestras | HTTP | p50 | p95 | Máx. | Criterio |
|---|:-:|:-:|:-:|:-:|:-:|:-:|
${api.map((a) => `| ${a.name} | ${a.n} | ${Object.keys(a.codes).join(', ')} | ${a.p50} ms | ${a.p95} ms | ${a.max} ms | ${mark(a.ok)} |`).join('\n')}

Peticiones en serie desde el mismo equipo, con 5 de calentamiento sin medir. No es una prueba de carga ni de concurrencia.
`)
log(`SMOKE-P4 → ${status}`)

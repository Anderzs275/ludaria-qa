# LUDARIA — Proyecto Final de QA & Testing Engineering con IA

**Estudiante:** Carlos Andres Polanco Zevallos
**Curso:** Especialización en QA & Testing Engineering con IA

Ludaria es un portal de noticias y guías al 100 % de videojuegos. Ofrece guías paso a paso por capítulo, avisa antes de cada contenido perdible y guarda el progreso personal de cada jugador. Este repositorio contiene el sistema bajo prueba y todo el ciclo de QA aplicado con un agente de IA y 5 skills.

## Resultado

| Casos | Aprobados | Fallidos | Bloqueados | % de éxito | Dictamen |
|:-:|:-:|:-:|:-:|:-:|:-:|
| 45 | 39 | 6 | 0 | 86.7 % | **NO-GO** (corrección acotada) |

Los riesgos críticos están controlados: ningún borrador llega al público, nadie escala de rol, el progreso es privado y se calcula bien, y el sistema resiste XSS. Los 6 defectos son de contrato (códigos HTTP distintos a los acordados) y de idioma (mensajes en inglés). Además, el smoke P4 de rendimiento pasó en escritorio (LCP de 0.60 a 0.65 s) y en la API (p95 de hasta 80 ms); en móvil el LCP es de 2.8 a 3.0 s y queda como observación. El detalle está en el [reporte de ejecución](resultados_qa/reporte_ejecucion_casos.md).

## Entregables

| # | Entregable | Archivo |
|:-:|---|---|
| 1 | Presentación ejecutiva (Parte 1 Negocio · Parte 2 Técnica) | [Ludaria · Reporte de calidad del MVP v1.0.pdf](resultados_qa/Ludaria%20%C2%B7%20Reporte%20de%20calidad%20del%20MVP%20v1.0%20-%20Carlos%20Polanco.pdf) |
| 2 | Requerimientos del sistema | [requerimientos-ludaria.md](docs/requerimientos-ludaria.md) |
| 3 | Historias de usuario base | [HU-base-ludaria.md](docs/HU-base-ludaria.md) |
| 4 | Historias de usuario refinadas | [HU-refinadas.md](resultados_qa/HU-refinadas.md) |
| 5 | Reporte completo de ejecución | [reporte_ejecucion_casos.md](resultados_qa/reporte_ejecucion_casos.md) |

## Proceso de QA con IA

El agente `qa-pipeline-agent` ejecutó 5 skills en secuencia, con dos Quality Gates en los que yo revisé y aprobé el avance.

| Fase | Skill | Salida |
|:-:|---|---|
| 1 | `auditar-requisitos-edge-cases` | [01_auditoria-requisitos.md](resultados_qa/01_auditoria-requisitos.md): 21 ambigüedades, 18 omisiones, 61 edge cases |
| — | **Quality Gate 1**: decisiones del Product Owner (D-01 a D-24) | [HU-refinadas.md](resultados_qa/HU-refinadas.md) |
| 2 | `hu-a-criterios-casos` | [02_casos-prueba.md](resultados_qa/02_casos-prueba.md) + [CSV](resultados_qa/02_casos-prueba.csv): 45 casos (EP, BVA, tabla de decisión, E2E) |
| 3 | `estrategia-risk-based-testing` | [03_estrategia-rbt.md](resultados_qa/03_estrategia-rbt.md): 14 áreas de riesgo, 40 h, criterios Go/No-Go |
| 4 | `exploratory-testing-sbtm` | [04_plan-exploratorio.md](resultados_qa/04_plan-exploratorio.md): 3 charters, 21 hipótesis SFDPOT |
| — | **Quality Gate 2**: aprobación de la ejecución | |
| 5 | `ejecutar-casos-evidencias-ppt` | Reporte, 45 carpetas de evidencias y presentación |

El agente y las skills están en [`.claude/`](.claude/).

## Estructura

```text
ludaria-qa/
├── .claude/          Agente y skills de IA del pipeline de QA
├── docs/             Caso de negocio, requerimientos, HU base y ambiente
├── resultados_qa/    Salidas de las 5 fases, reporte, presentación y evidencias/
└── web/              Sistema bajo prueba (Next.js + Payload CMS) y suite Playwright (qa-tests/)
```

## Cómo ejecutarlo

**Requisitos:** Node.js 20 o superior y PostgreSQL 17.

1. Crea la base de datos `ludaria` en PostgreSQL.
2. Crea el archivo `web/.env` (no se sube al repositorio):

   ```env
   DATABASE_URL=postgres://postgres:TU_CONTRASEÑA@127.0.0.1:5432/ludaria
   PAYLOAD_SECRET=una-cadena-secreta-larga
   ```

3. Instala, carga los datos de prueba y levanta el sitio:

   ```powershell
   cd web
   npm install
   npm run seed
   npm run dev
   ```

   Web: http://localhost:3000 · Panel: http://localhost:3000/admin

4. En otra terminal, dentro de `web/`, corre las pruebas (antes, vuelve a correr `npm run seed` para tener los datos limpios):

   ```powershell
   npx playwright install chromium
   npx playwright test -c qa-tests/playwright.config.ts
   ```

   Los resultados se escriben en `resultados_qa/evidencias/`.

5. Para el smoke P4 de rendimiento, detén `npm run dev` y usa la versión de producción (necesita Google Chrome):

   ```powershell
   npm run seed
   npm run build
   npm run start
   ```

   Y en otra terminal, dentro de `web/`:

   ```powershell
   node qa-tests/p4-rendimiento.mjs
   ```

Las cuentas de prueba y el contenido semilla están en [docs/ambiente-qa.md](docs/ambiente-qa.md).

## Stack

Next.js 16 · Payload CMS 3.96 · PostgreSQL 17 · Tailwind CSS v4 · Playwright 1.63

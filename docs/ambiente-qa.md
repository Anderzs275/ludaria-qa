# Ambiente QA — LUDARIA

Sistema bajo prueba para la Fase 5 del pipeline.

| Componente | Detalle |
|---|---|
| Aplicación | `web/` — Next.js 16 + Payload CMS 3.96 |
| Base de datos | PostgreSQL 17 local, base `ludaria` (`DATABASE_URL` en `web/.env`) |
| URL | http://localhost:3000 (web) · http://localhost:3000/admin (panel) · http://localhost:3000/api (REST) |

## Cómo levantarlo

```powershell
cd web
npm install
npm run seed   # borra y recrea los datos de prueba
npm run dev
```

## Cuentas de prueba (solo ambiente local)

| Correo | Rol | Contraseña |
|---|---|---|
| lector.ana@ludaria.test | Lector | `Ana2026pass` |
| lector.diego@ludaria.test | Lector | `Diego2026pass` |
| editor.bruno@ludaria.test | Editor | `Bruno2026pass` |
| admin.carla@ludaria.test | Administrador | `Carla2026pass` |

## Contenido semilla

| Slug | Tipo | Estado |
|---|---|---|
| `elden-ring-shadow-of-the-erdtree` | Juego (3 trofeos) | Publicado |
| `black-myth-wukong`, `pokemon-leyendas-z-a`, `juego-de-prueba-qa` | Juegos | Publicados |
| `hollow-knight-silksong` | Juego | Borrador |
| `elden-ring-shadow-erdtree-100` | Guía (3 capítulos, 8 pasos, 1 perdible) | Publicada |
| `guia-prueba-3-pasos`, `guia-prueba-200-pasos`, `guia-vacia` | Guías de cálculo | Publicadas |
| `pokemon-leyendas-z-a-100` | Guía (búsqueda con tildes) | Publicada |
| `hollow-knight-silksong-100` | Guía de juego en borrador | Publicada |
| `black-myth-wukong-100`, `elden-ring-jefes-borrador` | Guías | Borrador |
| 3 noticias + `silksong-fecha-filtrada` | Noticias | Publicadas / 1 borrador |

## Endpoints principales

| Endpoint | Uso |
|---|---|
| `POST /api/users` | Registro público (siempre rol lector) |
| `POST /api/users/login` · `POST /api/users/logout` · `GET /api/users/me` | Sesión |
| `GET/POST/PATCH/DELETE /api/games` · `/api/guides` · `/api/news` | Contenido editorial (borradores con `_status`) |
| `GET/PATCH /api/progress/:id` | Progreso del lector (solo el dueño) |
| `POST /api/progress/toggle` `{ guide, stepId, completed }` | Marcar o desmarcar un paso |

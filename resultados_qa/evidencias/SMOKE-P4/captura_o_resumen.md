# SMOKE-P4 · Rendimiento (RT-07)

| Campo | Valor |
|---|---|
| Estado | **PASSED** |
| Prioridad | P4 (RBT #14) |
| Fecha | 2026-12-16T01:28:33.663Z |
| Ambiente | http://localhost:3000, producción (next build + next start), Lighthouse 12.8.2, Node v26.15.0 |
| Equipo | AMD Ryzen 7 9700X 8-Core Processor, 31 GB de RAM |

## Páginas (criterio: LCP ≤ 2500 ms en escritorio, mediana de 3)

| Página | Perfil | LCP | FCP | TBT | CLS | Puntaje | Criterio |
|---|---|:-:|:-:|:-:|:-:|:-:|:-:|
| `/` | escritorio | 599 ms | 248 ms | 0 ms | 0 | 100 | ✅ |
| `/guias/elden-ring-shadow-erdtree-100` | escritorio | 639 ms | 247 ms | 0 ms | 0 | 100 | ✅ |
| `/guias/guia-prueba-200-pasos` | escritorio | 645 ms | 253 ms | 0 ms | 0 | 100 | ✅ |
| `/juegos/elden-ring-shadow-of-the-erdtree` | escritorio | 612 ms | 245 ms | 0 ms | 0 | 100 | ✅ |
| `/` | movil | 2831 ms | 909 ms | 63 ms | 0 | 96 | informativo (> 2,5 s) |
| `/guias/elden-ring-shadow-erdtree-100` | movil | 2952 ms | 907 ms | 39 ms | 0 | 95 | informativo (> 2,5 s) |
| `/guias/guia-prueba-200-pasos` | movil | 2964 ms | 907 ms | 51 ms | 0 | 95 | informativo (> 2,5 s) |
| `/juegos/elden-ring-shadow-of-the-erdtree` | movil | 2809 ms | 905 ms | 50 ms | 0 | 96 | informativo (> 2,5 s) |

## API (criterio: p95 ≤ 500 ms)

| Endpoint | Muestras | HTTP | p50 | p95 | Máx. | Criterio |
|---|:-:|:-:|:-:|:-:|:-:|:-:|
| GET /api/guides (listado) | 100 | 200 | 11.5 ms | 13.5 ms | 14.6 ms | ✅ |
| GET /api/guides (guía de 200 pasos) | 100 | 200 | 8.8 ms | 10.9 ms | 12.3 ms | ✅ |
| GET /api/games (listado) | 100 | 200 | 3.5 ms | 4.5 ms | 5.5 ms | ✅ |
| GET /api/news (listado) | 100 | 200 | 3.8 ms | 4.8 ms | 5.9 ms | ✅ |
| POST /api/progress/toggle (200 pasos) | 100 | 200 | 21.9 ms | 27.6 ms | 33.2 ms | ✅ |
| POST /api/users/login | 30 | 200 | 71.5 ms | 80.3 ms | 92.3 ms | ✅ |

Peticiones en serie desde el mismo equipo, con 5 de calentamiento sin medir. No es una prueba de carga ni de concurrencia.

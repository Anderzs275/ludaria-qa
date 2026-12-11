# TC-034 Impedir que el editor publique por API

| Campo | Valor |
|---|---|
| Prioridad | P1 |
| Estado | **PASSED** |
| Duración | 0.28 s |
| Fecha | 2026-12-11T03:04:17.962Z |
| Entorno | http://localhost:3000 |

## Resultado obtenido
- PATCH _status=published (editor) → HTTP 403
- Estado de la guía después del intento: draft

## Archivos
- `consola_logs.txt`
- `request_response.json`
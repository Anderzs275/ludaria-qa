# TC-033 El editor crea una guía y queda en borrador

| Campo | Valor |
|---|---|
| Prioridad | P1 |
| Estado | **PASSED** |
| Duración | 0.31 s |
| Fecha | 2026-12-11T03:04:17.607Z |
| Entorno | http://localhost:3000 |

## Resultado obtenido
- POST /api/guides (editor) → HTTP 201, _status = draft
- Visitante consulta el slug → totalDocs = 0

## Archivos
- `consola_logs.txt`
- `request_response.json`
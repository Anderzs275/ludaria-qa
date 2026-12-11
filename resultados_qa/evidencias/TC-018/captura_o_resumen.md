# TC-018 Ocultar una guía en borrador en web y API

| Campo | Valor |
|---|---|
| Prioridad | P1 |
| Estado | **PASSED** |
| Duración | 0.34 s |
| Fecha | 2026-12-11T03:04:21.992Z |
| Entorno | http://localhost:3000 |

## Resultado obtenido
- Web /guias/black-myth-wukong-100 → HTTP 404
- API slug → totalDocs 0; con draft=true → 0; borradores en listado draft=true: []

## Archivos
- `captura.png`
- `consola_logs.txt`
- `request_response.json`
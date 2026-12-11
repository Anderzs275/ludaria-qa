# TC-039 Impedir eliminar un juego con guías

| Campo | Valor |
|---|---|
| Prioridad | P3 |
| Estado | **PASSED** |
| Duración | 0.12 s |
| Fecha | 2026-12-11T03:04:51.382Z |
| Entorno | http://localhost:3000 |

## Resultado obtenido
- DELETE juego con guías → HTTP 400 "El juego tiene guías asociadas"; juego sigue existiendo: true

## Archivos
- `consola_logs.txt`
- `request_response.json`
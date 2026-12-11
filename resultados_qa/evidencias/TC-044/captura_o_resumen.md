# TC-044 No devolver todo el catálogo con inyección o comodines

| Campo | Valor |
|---|---|
| Prioridad | P2 |
| Estado | **PASSED** |
| Duración | 0.44 s |
| Fecha | 2026-12-11T03:04:45.033Z |
| Entorno | http://localhost:3000 |

## Resultado obtenido
- Resultados: {"' OR 1=1 --":"HTTP 200, 0 resultados","%":"HTTP 200, 0 resultados","_":"HTTP 200, 0 resultados"}

## Archivos
- `consola_logs.txt`
- `q_guion_bajo.png`
- `q_porcentaje.png`
- `q_sqli.png`
- `request_response.json`
# TC-024 No duplicar un paso marcado dos veces

| Campo | Valor |
|---|---|
| Prioridad | P1 |
| Estado | **PASSED** |
| Duración | 0.21 s |
| Fecha | 2026-12-11T03:04:38.370Z |
| Entorno | http://localhost:3000 |

## Resultado obtenido
- 2 toggles en paralelo del mismo paso → HTTP 200 y 200
- Documentos de progreso de Ana para la guía: 1
- PATCH con [s1, s1, s1, "id-falso"] → HTTP 200; guardado = ["6b1b682f1f06c5c53da40eac"]

## Archivos
- `consola_logs.txt`
- `request_response.json`
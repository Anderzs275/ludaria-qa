# TC-007 Ignorar el campo role enviado en el registro público

| Campo | Valor |
|---|---|
| Prioridad | P1 |
| Estado | **PASSED** |
| Duración | 0.10 s |
| Fecha | 2026-12-11T03:04:23.373Z |
| Entorno | http://localhost:3000 |

## Resultado obtenido
- POST /api/users con role=admin → HTTP 201, rol guardado = lector

## Archivos
- `consola_logs.txt`
- `request_response.json`
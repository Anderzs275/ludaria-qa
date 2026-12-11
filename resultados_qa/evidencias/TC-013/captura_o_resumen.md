# TC-013 Invalidar la sesión al cerrar sesión

| Campo | Valor |
|---|---|
| Prioridad | P2 |
| Estado | **PASSED** |
| Duración | 0.14 s |
| Fecha | 2026-12-11T03:04:48.777Z |
| Entorno | http://localhost:3000 |

## Resultado obtenido
- Logout → HTTP 200; /me → user = null; toggle → HTTP 401

## Archivos
- `consola_logs.txt`
- `request_response.json`
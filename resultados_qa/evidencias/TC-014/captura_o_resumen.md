# TC-014 Impedir inyección SQL en el login

| Campo | Valor |
|---|---|
| Prioridad | P2 |
| Estado | **PASSED** |
| Duración | 0.02 s |
| Fecha | 2026-12-11T03:04:48.369Z |
| Entorno | http://localhost:3000 |

## Resultado obtenido
- Login con inyección → HTTP 401; token entregado: false

## Archivos
- `consola_logs.txt`
- `request_response.json`
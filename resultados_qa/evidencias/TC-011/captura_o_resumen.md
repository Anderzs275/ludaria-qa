# TC-011 Bloquear la cuenta al quinto intento fallido

| Campo | Valor |
|---|---|
| Prioridad | P2 |
| Estado | **PASSED** |
| Duración | 0.77 s |
| Fecha | 2026-12-11T03:04:46.770Z |
| Entorno | http://localhost:3000 |

## Resultado obtenido
- Tras 4 fallos, login correcto → HTTP 200
- 5 fallos → [401,401,401,401,401]; login correcto después → HTTP 401 "This user is locked due to having too many failed login attempts."

## Archivos
- `consola_logs.txt`
- `request_response.json`
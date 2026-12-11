# TC-032 Responder 404 a un juego inexistente o en borrador

| Campo | Valor |
|---|---|
| Prioridad | P3 |
| Estado | **PASSED** |
| Duración | 0.41 s |
| Fecha | 2026-12-11T03:04:52.593Z |
| Entorno | http://localhost:3000 |

## Resultado obtenido
- /juegos/no-existe → HTTP 404; /juegos/hollow-knight-silksong → HTTP 404; página 404 propia: true

## Archivos
- `borrador.png`
- `consola_logs.txt`
- `no_existe.png`
- `request_response.json`
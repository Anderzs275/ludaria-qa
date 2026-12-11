# TC-010 Mostrar el mismo mensaje con correo inexistente o contraseña errónea

| Campo | Valor |
|---|---|
| Prioridad | P2 |
| Estado | **PASSED** |
| Duración | 0.42 s |
| Fecha | 2026-12-11T03:04:48.272Z |
| Entorno | http://localhost:3000 |

## Resultado obtenido
- Contraseña errónea → HTTP 401 "The email or password provided is incorrect."; correo inexistente → HTTP 401 "The email or password provided is incorrect."
- Web muestra: "Correo o contraseña incorrectos"

## Archivos
- `captura.png`
- `consola_logs.txt`
- `request_response.json`
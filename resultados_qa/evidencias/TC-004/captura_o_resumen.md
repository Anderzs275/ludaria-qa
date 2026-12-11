# TC-004 Rechazar contraseña sin número o sin letra

| Campo | Valor |
|---|---|
| Prioridad | P3 |
| Estado | **PASSED** |
| Duración | 0.03 s |
| Fecha | 2026-12-11T03:04:49.877Z |
| Entorno | http://localhost:3000 |

## Resultado obtenido
- Solo letras → HTTP 400 "La contraseña debe tener entre 8 y 128 caracteres, con al menos una letra y un número"; solo números → HTTP 400 "La contraseña debe tener entre 8 y 128 caracteres, con al menos una letra y un número"

## Archivos
- `consola_logs.txt`
- `request_response.json`
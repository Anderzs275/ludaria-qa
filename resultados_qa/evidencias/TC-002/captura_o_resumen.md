# TC-002 Validar el límite inferior de longitud de contraseña

| Campo | Valor |
|---|---|
| Prioridad | P3 |
| Estado | **PASSED** |
| Duración | 0.10 s |
| Fecha | 2026-12-11T03:04:49.598Z |
| Entorno | http://localhost:3000 |

## Resultado obtenido
- 7 caracteres → HTTP 400 "La contraseña debe tener entre 8 y 128 caracteres, con al menos una letra y un número"; 8 caracteres → HTTP 201

## Archivos
- `consola_logs.txt`
- `request_response.json`
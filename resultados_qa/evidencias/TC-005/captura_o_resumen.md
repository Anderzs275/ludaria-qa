# TC-005 Rechazar correo duplicado con distinta capitalización

| Campo | Valor |
|---|---|
| Prioridad | P3 |
| Estado | **FAILED** |
| Duración | 0.07 s |
| Fecha | 2026-12-11T03:04:50.023Z |
| Entorno | http://localhost:3000 |

## Resultado obtenido
- Correo en mayúsculas ya registrado → HTTP 400 "A user with the given email is already registered."

## Error de aserción
```text
Error: expect(received).toBe(expected) // Object.is equality

Expected: "Este correo ya está en uso"
Received: "A user with the given email is already registered."
```

## Archivos
- `consola_logs.txt`
- `request_response.json`
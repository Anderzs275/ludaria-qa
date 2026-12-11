# TC-012 Rechazar la contraseña correcta durante el bloqueo

| Campo | Valor |
|---|---|
| Prioridad | P2 |
| Estado | **FAILED** |
| Duración | 0.43 s |
| Fecha | 2026-12-11T03:04:47.284Z |
| Entorno | http://localhost:3000 |

## Resultado obtenido
- Login correcto con cuenta bloqueada → HTTP 401: "This user is locked due to having too many failed login attempts."
- Mensaje genérico de credenciales erróneas: "The email or password provided is incorrect."
- Web muestra: "Correo o contraseña incorrectos"

## Error de aserción
```text
Error: expect(received).toBe(expected) // Object.is equality

Expected: "The email or password provided is incorrect."
Received: "This user is locked due to having too many failed login attempts."
```

## Archivos
- `captura.png`
- `captura_fallo.png`
- `consola_logs.txt`
- `request_response.json`
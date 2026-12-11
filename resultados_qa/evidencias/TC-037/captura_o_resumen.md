# TC-037 Impedir que el editor se cambie el rol

| Campo | Valor |
|---|---|
| Prioridad | P1 |
| Estado | **FAILED** |
| Duración | 0.22 s |
| Fecha | 2026-12-11T03:04:20.318Z |
| Entorno | http://localhost:3000 |

## Resultado obtenido
- PATCH role=admin (editor sobre sí mismo) → HTTP 200
- Rol de Bruno después del intento: editor

## Error de aserción
```text
Error: expect(received).toBe(expected) // Object.is equality

Expected: 403
Received: 200
```

## Archivos
- `consola_logs.txt`
- `request_response.json`
# TC-025 Impedir leer o modificar el progreso de otro usuario

| Campo | Valor |
|---|---|
| Prioridad | P1 |
| Estado | **FAILED** |
| Duración | 0.28 s |
| Fecha | 2026-12-11T03:04:23.729Z |
| Entorno | http://localhost:3000 |

## Resultado obtenido
- Ana GET progreso de Diego → HTTP 404; PATCH → HTTP 403; listado filtrado por Diego → 0 docs
- Progreso de Diego después: ["6b1b682f1f06c5c53da40eac"]

## Error de aserción
```text
Error: expect(received).toBe(expected) // Object.is equality

Expected: 404
Received: 403
```

## Archivos
- `consola_logs.txt`
- `request_response.json`
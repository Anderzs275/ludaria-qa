# TC-027 Pedir iniciar sesión al marcar un paso sin sesión

| Campo | Valor |
|---|---|
| Prioridad | P1 |
| Estado | **FAILED** |
| Duración | 0.47 s |
| Fecha | 2026-12-11T03:04:25.136Z |
| Entorno | http://localhost:3000 |

## Resultado obtenido
- Web: clic en Completado sin sesión → redirige a /login?next=%2Fguias%2Fguia-prueba-3-pasos
- API sin sesión: POST /api/progress/toggle → HTTP 401; POST /api/progress → HTTP 403

## Error de aserción
```text
Error: expect(received).toBe(expected) // Object.is equality

Expected: 401
Received: 403
```

## Archivos
- `captura.png`
- `captura_fallo.png`
- `consola_logs.txt`
- `request_response.json`
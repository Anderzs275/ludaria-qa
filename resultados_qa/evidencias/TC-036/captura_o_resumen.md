# TC-036 Impedir al lector entrar al panel y crear contenido

| Campo | Valor |
|---|---|
| Prioridad | P1 |
| Estado | **FAILED** |
| Duración | 1.47 s |
| Fecha | 2026-12-11T03:04:19.518Z |
| Entorno | http://localhost:3000 |

## Resultado obtenido
- /admin como lector muestra: "Unauthorized, this user does not have access to the admin panel. You are not allowed to access this page. Log out"
- POST /api/news (lector) → HTTP 403

## Error de aserción
```text
Error: expect(received).toContain(expected) // indexOf

Expected substring: "No tienes acceso"
Received string:    "Unauthorized, this user does not have access to the admin panel. You are not allowed to access this page. Log out"
```

## Archivos
- `admin_como_lector.png`
- `captura_fallo.png`
- `consola_logs.txt`
- `request_response.json`
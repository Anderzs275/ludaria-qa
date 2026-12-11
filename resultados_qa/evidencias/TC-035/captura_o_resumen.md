# TC-035 El administrador publica y despublica una guía

| Campo | Valor |
|---|---|
| Prioridad | P1 |
| Estado | **PASSED** |
| Duración | 0.68 s |
| Fecha | 2026-12-11T03:04:21.573Z |
| Entorno | http://localhost:3000 |

## Resultado obtenido
- PATCH _status=published (admin) → HTTP 200
- Web /guias/guia-de-prueba-editor tras publicar → HTTP 200
- PATCH _status=draft (admin) → HTTP 200
- Web tras despublicar → HTTP 404

## Archivos
- `consola_logs.txt`
- `despublicada.png`
- `publicada.png`
- `request_response.json`
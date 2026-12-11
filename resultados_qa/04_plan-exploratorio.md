# Fase 4 · Plan de Exploratory Testing (SBTM) — LUDARIA

| Campo | Valor |
|---|---|
| Skill | `exploratory-testing-sbtm` |
| Entrada | Áreas P1 y P2 de `03_estrategia-rbt.md` + edge cases complejos de `01_auditoria-requisitos.md` |
| Fecha | 10 de diciembre de 2026 |
| Tiempo total | 3 sesiones × 60 min = 3 h (incluidas en las 40 h de la Fase 3) |

## 1. Test Charters (SBTM)

| Charter | Duración | Áreas RBT cubiertas | Edge cases de la Fase 1 |
|---|:-:|---|---|
| CH-01 | 60 min | #1 Control de acceso (P1) · #3 Escalada de rol (P1) · #4 IDOR (P1) | EC-01-09, EC-03-08/09/10, EC-05-01 a EC-05-05 |
| CH-02 | 60 min | #2 Fuga de borradores (P1) · #6 XSS (P2) · #8 Búsqueda (P2) | EC-02-07/08, EC-04-07, EC-05-10, EC-06-04/06/07/08 |
| CH-03 | 60 min | #5 Progreso (P1) · #7 Perdibles (P2) · #9 Sesión (P2) · #13 Responsive (P3) | EC-02-04/09, EC-03-04/05/06/07/11, ALT-03-03/04/05 |

- **CH-01 · "El usuario malicioso" (60 min):** **Explorar** la API REST de Payload (`/api/users`, `/api/guides`, `/api/news`, `/api/games`, `/api/progress`) y el panel `/admin` **con** las 4 cuentas semilla (visitante, Ana lectora, Bruno editor, Carla admin), Postman/`curl` y DevTools para editar cookies y payloads **para descubrir** operaciones permitidas a un rol que no debería tenerlas, campos que se pueden escribir sin permiso (`role`, `_status`, `user`, `createdBy`) y respuestas que revelan la existencia de recursos ajenos.
- **CH-02 · "El curioso que busca spoilers" (60 min):** **Explorar** todas las salidas de contenido (páginas `/guias`, `/juegos`, `/noticias`, `/buscar`, la portada, la API con `?draft=true`, `depth`, `where`, las relaciones y `/api/<colección>/versions`) **con** contenido en borrador, recién despublicado y con payloads XSS/inyección **para descubrir** cualquier camino por el que un borrador o un script llegue al público.
- **CH-03 · "El completista impaciente con red inestable" (60 min):** **Explorar** el marcado de progreso en la guía principal y en `guia-prueba-200-pasos` **con** doble clic, dos pestañas, modo offline de DevTools, sesión que expira, el editor cambiando la guía a la vez y un viewport de 375 px **para descubrir** porcentajes incorrectos, pasos duplicados o perdidos, casillas que mienten (marcadas sin guardar) y alertas de perdible ocultas en móvil.

## 2. Hipótesis de Prueba (Matriz SFDPOT)

| ID | Charter | Dimensión SFDPOT | Hipótesis de Prueba | Experimento / Ataque Concreto | Señal de Fallo (Oráculo) |
|---|---|---|---|---|---|
| HYP-01 | CH-01 | F - Función | Creo que si el editor publica por API, Payload lo permitirá porque el control de `_status` suele quedar solo en la UI. | `PATCH /api/guides/:id {"_status":"published"}` con cookie de Bruno | HTTP 200 y la guía visible en la web |
| HYP-02 | CH-01 | D - Datos | Creo que si el editor se edita a sí mismo enviando `role`, el campo se guardará porque el `access` de `users.update` permite editar el propio documento. | `PATCH /api/users/<id Bruno> {"role":"admin"}` | HTTP 200 y Bruno ve opciones de admin al recargar |
| HYP-03 | CH-01 | D - Datos | Creo que si registro una cuenta con `role`, `createdBy` o `loginAttempts` en el payload, alguno se guardará. | `POST /api/users` con los 3 campos extra | Cualquiera de los campos persistido |
| HYP-04 | CH-01 | S - Estructura | Creo que si pido el progreso de otro con `where`, el filtro de dueño no se aplicará a las consultas de lista. | `GET /api/progress?where[user][equals]=<id Diego>` con cookie de Ana | Aparece el progreso de Diego |
| HYP-05 | CH-01 | S - Estructura | Creo que el lector puede leer la colección `users` completa (correos de todos). | `GET /api/users` con cookie de Ana | Lista con correos de otros usuarios |
| HYP-06 | CH-01 | F - Función | Creo que el editor puede eliminar por el endpoint masivo aunque no por ID. | `DELETE /api/guides?where[id][in]=<id>` con cookie de Bruno | Documento eliminado |
| HYP-07 | CH-02 | S - Estructura | Creo que `?draft=true` devuelve borradores al público porque el `read` no filtra `_status`. | `GET /api/guides?draft=true` sin sesión | Aparece `black-myth-wukong-100` |
| HYP-08 | CH-02 | S - Estructura | Creo que un borrador se filtra por una relación: una noticia publicada que apunta a un juego en borrador lo trae completo con `depth=2`. | `GET /api/news?depth=2` sin sesión | El objeto del juego `hollow-knight-silksong` dentro de la noticia |
| HYP-09 | CH-02 | S - Estructura | Creo que el historial de versiones de una guía publicada expone texto de borradores posteriores. | `GET /api/guides/versions` sin sesión | HTTP 200 con versiones |
| HYP-10 | CH-02 | T - Tiempo | Creo que tras despublicar, la página sigue visible por la caché de Next.js. | Despublicar como Carla y abrir la URL a los 1, 10 y 60 s en ventana privada | HTTP 200 después de despublicar |
| HYP-11 | CH-02 | D - Datos | Creo que el texto enriquecido de un paso permite un enlace `javascript:`. | Paso con enlace `javascript:alert(document.cookie)` | Clic en el enlace ejecuta el script |
| HYP-12 | CH-02 | D - Datos | Creo que la búsqueda con `%` o `_` devuelve todo el catálogo porque se pasa tal cual a `like`. | `/buscar?q=%25` y `/buscar?q=_` | Resultados de todos los juegos y guías |
| HYP-13 | CH-02 | D - Datos | Creo que la búsqueda no encuentra "Pokémon" con "pokemon" porque PostgreSQL compara con tildes. | `/buscar?q=pokemon` | 0 resultados |
| HYP-14 | CH-03 | T - Tiempo | Creo que con doble clic rápido la casilla queda desmarcada pero el servidor la guarda marcada (o al revés). | Doble clic en < 200 ms y recargar | Estado de la casilla distinto al del servidor |
| HYP-15 | CH-03 | T - Tiempo | Creo que con dos pestañas la última escritura borra la otra porque se envía el arreglo completo de `completedSteps`. | Pestaña A marca paso 1; pestaña B (sin recargar) marca paso 2; recargar | Solo queda marcado uno |
| HYP-16 | CH-03 | O - Operación | Creo que sin red la casilla queda marcada aunque no se guardó. | DevTools → Offline → marcar paso → Online → recargar | Paso desmarcado sin aviso previo |
| HYP-17 | CH-03 | F - Función | Creo que si el editor elimina un paso ya marcado, el % supera 100 % o cuenta un paso fantasma. | Ana completa 3/3; Carla elimina un paso; Ana recarga | Muestra 150 % o 3/2 |
| HYP-18 | CH-03 | F - Función | Creo que si dos pasos tienen el mismo `order`, se muestran en orden aleatorio entre recargas. | Dos pasos con `order: 1`; recargar 5 veces | El orden cambia |
| HYP-19 | CH-03 | P - Plataforma | Creo que en 375 px el bloque de alerta de perdible se corta o queda detrás de otro elemento. | Viewport iPhone SE, zoom 200 % | Texto de advertencia no legible completo |
| HYP-20 | CH-03 | O - Operación | Creo que si la sesión expira y marco un paso, la UI muestra 100 % aunque el servidor responde 401. | Borrar la cookie `payload-token` y marcar | Casilla marcada sin redirección a login |
| HYP-21 | CH-03 | P - Plataforma | Creo que la navegación entre capítulos no funciona solo con teclado. | Tab / Enter por la guía completa | Botón anterior/siguiente no alcanzable |

**Personas de prueba:**
- **"El usuario malicioso"** (CH-01, CH-02): conoce la API de Payload y edita payloads y cookies.
- **"El completista impaciente"** (CH-03): marca rápido, usa varias pestañas y juega con el celular al lado.
- **"El jugador con red inestable"** (CH-03): Wi-Fi que se cae a mitad de una sesión de juego.

## 3. Hoja de Sesión SBTM (Plantilla de Documentación de Hallazgos)

> Se completa una hoja por charter durante la Fase 5. Si algo no se puede explorar (p. ej., el ambiente no está arriba), la sesión se registra como **BLOCKED**, nunca con hallazgos inventados.

### Sesión SBTM-001
- **ID Sesión:** `SBTM-001` | **Tester:** `[Nombre del alumno]` | **Fecha:** `[YYYY-MM-DD]` | **Entorno:** `[Local http://localhost:3000 / URL QA]`
- **Charter ejecutado:** `CH-01 · El usuario malicioso`
- **Distribución TBS:** Testing: `__%` | Bug Investigation: `__%` | Setup: `__%`
- **Hipótesis cubiertas:** HYP-01 a HYP-06

#### Notas cronológicas
| Minuto | Acción / Observación |
|---|---|
| 00:00 | |

#### Hallazgos y Defectos Detectados
| ID | Tipo (Bug / Duda / UX) | Severidad | Descripción del Hallazgo | Pasos de Reproducción | Evidencia / Logs |
|---|---|---|---|---|---|
| FIND-01 | | | | | `evidencias/SBTM-001/...` |

#### Preguntas / Riesgos abiertos
-

### Sesión SBTM-002
- **ID Sesión:** `SBTM-002` | **Tester:** `[Nombre del alumno]` | **Fecha:** `[YYYY-MM-DD]` | **Entorno:** `[...]`
- **Charter ejecutado:** `CH-02 · El curioso que busca spoilers`
- **Distribución TBS:** Testing: `__%` | Bug Investigation: `__%` | Setup: `__%`
- **Hipótesis cubiertas:** HYP-07 a HYP-13

| ID | Tipo (Bug / Duda / UX) | Severidad | Descripción del Hallazgo | Pasos de Reproducción | Evidencia / Logs |
|---|---|---|---|---|---|
| FIND-01 | | | | | `evidencias/SBTM-002/...` |

### Sesión SBTM-003
- **ID Sesión:** `SBTM-003` | **Tester:** `[Nombre del alumno]` | **Fecha:** `[YYYY-MM-DD]` | **Entorno:** `[...]`
- **Charter ejecutado:** `CH-03 · El completista impaciente con red inestable`
- **Distribución TBS:** Testing: `__%` | Bug Investigation: `__%` | Setup: `__%`
- **Hipótesis cubiertas:** HYP-14 a HYP-21

| ID | Tipo (Bug / Duda / UX) | Severidad | Descripción del Hallazgo | Pasos de Reproducción | Evidencia / Logs |
|---|---|---|---|---|---|
| FIND-01 | | | | | `evidencias/SBTM-003/...` |

### Próximos Pasos / Nuevos Charters Sugeridos
- **CH-04 (sugerido, siguiente ronda):** Explorar accesibilidad (RNF-010) con lector de pantalla y solo teclado.
- **CH-05 (sugerido):** Explorar la carga de imágenes en `media` (tipos de archivo, tamaño, SVG con script) para descubrir subida de archivos maliciosos.
- Cualquier hallazgo `Alta` de CH-01 o CH-02 debe convertirse en caso formal de regresión.

---

> **QUALITY GATE 2 ACTIVADO — Confirmación de Ejecución:**
> He completado el diseño integral de pruebas (Fases 1 a 4).
> **¿Deseas iniciar con la ejecución de los casos de prueba?**
> *(Si deseas continuar, indícame el entorno, URL o repositorio donde se ejecutarán los casos).*

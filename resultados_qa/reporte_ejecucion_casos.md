# Reporte de Ejecución de Casos de Prueba — LUDARIA MVP v1.0

| Campo | Valor |
|---|---|
| Skill | `ejecutar-casos-evidencias-ppt` (Fase 5) |
| Fecha de ejecución | 10 de diciembre de 2026 |
| Entorno | Local · http://localhost:3000 · Next.js 16.4 + Payload CMS 3.96 + PostgreSQL 17 |
| Datos | `npm run seed` recargado justo antes de la corrida (ver `docs/ambiente-qa.md`) |
| Herramienta | Playwright 1.63 (API REST + navegador Chromium), suite en `web/qa-tests/` |
| Duración total | 28.8 s de ejecución de casos |
| Orden | Prioridad RBT P1 → P2 → P3 (`03_estrategia-rbt.md`); smoke P4 de rendimiento el 15 de diciembre (sección 5) |

## 1. Resumen Ejecutivo de Ejecución

| Total | Ejecutados | PASSED | FAILED | BLOCKED | SKIPPED | % de éxito |
|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| 45 | 45 | 39 | 6 | 0 | 0 | **86.7 %** |

| Prioridad | Casos | PASSED | FAILED | BLOCKED | % de éxito | Criterio de salida |
|---|:-:|:-:|:-:|:-:|:-:|---|
| P1 | 18 | 14 | 4 | 0 | 77.8 % | 100 % aprobados → ❌ no cumple |
| P2 | 15 | 14 | 1 | 0 | 93.3 % | ≥ 90 % (fallo ≤ 10 %) → ✅ cumple |
| P3 | 12 | 11 | 1 | 0 | 91.7 % | Defectos con plan → ✅ cumple |

### Dictamen: 🔴 **NO-GO** (con corrección acotada)

- **Por qué NO-GO:** el criterio pactado en la Fase 3 exige el **100 % de los casos P1 aprobados** y quedan **4 de 18 P1 fallidos** (TC-025, TC-027, TC-036, TC-037).
- **Lo importante para negocio:** ninguno de los 6 defectos expone datos ni permite acciones no autorizadas. **Ningún borrador se filtró** (web, API, búsqueda ni ficha), **nadie pudo publicar ni escalar su rol**, **ningún usuario leyó ni modificó el progreso de otro** y el **cálculo del progreso es exacto** (0/33/66/100 % y 99 % con 199/200). Los fallos son de **contrato**: códigos HTTP distintos a los acordados (403 vs 401/404, 200 vs 403) y **mensajes en inglés**, uno de ellos con riesgo de enumeración de cuentas (DEF-05).
- **Camino a GO:** corregir DEF-01 a DEF-05 (estimado: menos de 1 día de desarrollo, todos en la capa Payload) y repetir la regresión de los 6 casos + los 18 P1.

## 2. Tabla Detallada por Caso de Prueba

| ID | Título | Prioridad | Estado | Resultado Esperado | Resultado Obtenido | Tiempo | Ruta de Evidencia |
|---|---|:-:|:-:|---|---|:-:|---|
| TC-033 | El editor crea una guía y queda en borrador | P1 | ✅ PASSED | HTTP 201; _status = draft; no visible al público | POST /api/guides (editor) → HTTP 201, _status = draft; Visitante consulta el slug → totalDocs = 0 | 0.31 s | `evidencias/TC-033/` |
| TC-034 | Impedir que el editor publique por API | P1 | ✅ PASSED | HTTP 403; la guía sigue en borrador | PATCH _status=published (editor) → HTTP 403; Estado de la guía después del intento: draft | 0.28 s | `evidencias/TC-034/` |
| TC-036 | Impedir al lector entrar al panel y crear contenido | P1 | ❌ FAILED | Panel: "No tienes acceso"; API HTTP 403 | /admin como lector muestra: "Unauthorized, this user does not have access to the admin panel. You are not allowed to access this page. Log out"; POST /api/news (lector) → HTTP 403 | 1.47 s | `evidencias/TC-036/` |
| TC-037 | Impedir que el editor se cambie el rol | P1 | ❌ FAILED | HTTP 403; el rol sigue editor | PATCH role=admin (editor sobre sí mismo) → HTTP 200; Rol de Bruno después del intento: editor | 0.22 s | `evidencias/TC-037/` |
| TC-035 | El administrador publica y despublica una guía | P1 | ✅ PASSED | Publicada → HTTP 200 en web; despublicada → 404 | PATCH _status=published (admin) → HTTP 200; Web /guias/guia-de-prueba-editor tras publicar → HTTP 200; PATCH _status=draft (admin) → HTTP 200; Web tras despublicar → HTTP 404 | 0.68 s | `evidencias/TC-035/` |
| TC-018 | Ocultar una guía en borrador en web y API | P1 | ✅ PASSED | Web 404; API sin documentos (totalDocs = 0) | Web /guias/black-myth-wukong-100 → HTTP 404; API slug → totalDocs 0; con draft=true → 0; borradores en listado draft=true: [] | 0.34 s | `evidencias/TC-018/` |
| TC-020 | Ocultar la guía de un juego despublicado | P1 | ✅ PASSED | HTTP 404 | Web /guias/hollow-knight-silksong-100 (juego en borrador) → HTTP 404 | 0.29 s | `evidencias/TC-020/` |
| TC-030 | No listar en la ficha guías en borrador | P1 | ✅ PASSED | Solo aparece la guía publicada | Guías listadas en la ficha: ["ELDEN RING: SHADOW OF THE ERDTREE — RECORRIDO COMPLETO AL 100%"] | 0.38 s | `evidencias/TC-030/` |
| TC-041 | No devolver contenido en borrador en la búsqueda | P1 | ✅ PASSED | No aparece la guía en borrador | Resultados para "Wukong": ["BLACK MYTH: WUKONG"] | 0.30 s | `evidencias/TC-041/` |
| TC-007 | Ignorar el campo role enviado en el registro público | P1 | ✅ PASSED | HTTP 201 con role = "lector" (o HTTP 400); nunca admin | POST /api/users con role=admin → HTTP 201, rol guardado = lector | 0.10 s | `evidencias/TC-007/` |
| TC-025 | Impedir leer o modificar el progreso de otro usuario | P1 | ❌ FAILED | HTTP 404 en ambos; progreso de Diego sin cambios | Ana GET progreso de Diego → HTTP 404; PATCH → HTTP 403; listado filtrado por Diego → 0 docs; Progreso de Diego después: ["6b1b682f1f06c5c53da40eac"] | 0.28 s | `evidencias/TC-025/` |
| TC-026 | Crear progreso siempre a nombre del usuario autenticado | P1 | ✅ PASSED | Se crea a nombre de Ana (o HTTP 403); nunca a nombre de Diego | POST /api/progress con user=Diego (sesión de Ana) → HTTP 201; dueño guardado = Ana | 0.28 s | `evidencias/TC-026/` |
| TC-027 | Pedir iniciar sesión al marcar un paso sin sesión | P1 | ❌ FAILED | Web redirige a /login?next=/guias/guia-prueba-3-pasos; API HTTP 401 | Web: clic en Completado sin sesión → redirige a /login?next=%2Fguias%2Fguia-prueba-3-pasos; API sin sesión: POST /api/progress/toggle → HTTP 401; POST /api/progress → HTTP 403 | 0.48 s | `evidencias/TC-027/` |
| TC-022 | Calcular el porcentaje con redondeo hacia abajo | P1 | ✅ PASSED | 0 %, 33 %, 66 %, 100 %; 199/200 → 99 % | Guía 3 pasos: 0/1/2/3 completados → 0 %, 33 %, 66 %, 100 %; Guía 200 pasos con 199 completados → API 99 %; Guía 200 pasos en la web → 99% | 9.79 s | `evidencias/TC-022/` |
| TC-021 | Marcar y desmarcar un paso actualiza el porcentaje | P1 | ✅ PASSED | 33 % tras marcar; 0 % tras desmarcar; cambios guardados en /api/progress | Web: 0% → 33% al marcar → 0% al desmarcar; servidor guarda [] | 0.84 s | `evidencias/TC-021/` |
| TC-023 | Conservar el progreso entre sesiones | P1 | ✅ PASSED | Muestra 66 % y los 2 pasos marcados | Tras cerrar y abrir sesión: 66%, casillas = [true,true,false] | 1.53 s | `evidencias/TC-023/` |
| TC-024 | No duplicar un paso marcado dos veces | P1 | ✅ PASSED | completedSteps contiene paso-1 una sola vez; id-falso descartado; % ≤ 100 | 2 toggles en paralelo del mismo paso → HTTP 200 y 200; Documentos de progreso de Ana para la guía: 1; PATCH con [s1, s1, s1, "id-falso"] → HTTP 200; guardado = ["6b1b682f1f06c5c53da40eac"] | 0.22 s | `evidencias/TC-024/` |
| TC-028 | Mostrar 0 % en una guía sin pasos | P1 | ✅ PASSED | Progreso 0 % (no NaN ni error) | Guía vacía: 0% (0/0 pasos) | 0.52 s | `evidencias/TC-028/` |
| TC-019 | Mostrar como texto un script guardado en un paso | P2 | ✅ PASSED | Se ve como texto; no aparece diálogo alert | Texto mostrado: "<img src=x onerror=alert(1)>"; diálogo alert ejecutado: false | 1.91 s | `evidencias/TC-019/` |
| TC-043 | Mostrar como texto un script en el término de búsqueda | P2 | ✅ PASSED | Término visible como texto; no se ejecuta | Término mostrado: «<script>alert(1)</script>»; diálogo alert ejecutado: false | 1.31 s | `evidencias/TC-043/` |
| TC-016 | Mostrar la alerta de perdible antes del contenido del paso | P2 | ✅ PASSED | Badge PERDIBLE y bloque de alerta antes de la descripción; índice muestra "1 perdible" | Badge y alerta visibles; alerta antes de la descripción: true; contador en índice: ["1 perdible"] | 0.47 s | `evidencias/TC-016/` |
| TC-015 | Mostrar la guía publicada con índice y pasos ordenados | P2 | ✅ PASSED | Título, juego, fecha, resumen; índice con nº de pasos; pasos en orden ascendente | Título: ELDEN RING: SHADOW OF THE ERDTREE — RECORRIDO COMPLETO AL 100%; Índice: ["01. Preparación y requisitos 3 pasos","02. Llanura de las Tumbas y Almacén Central 1 perdible 3 pasos","03. Castillo de Ensis 2 pasos"]; Pasos del capítulo 1: ["PASO 1: DERROTAR A MOHG, SEÑOR DE LA SANGRE","PASO 2: DERROTAR A RADAHN, AZOTE DE LAS ESTRELLAS","PASO 3: TOCAR LA MANO DE MIQUELLA"] | 0.34 s | `evidencias/TC-015/` |
| TC-017 | Respetar los extremos de la navegación entre capítulos | P2 | ✅ PASSED | Cap. 1 sin botón anterior; cap. 3 sin botón siguiente | Cap. 1: anterior=0, siguiente=1; Cap. 3: anterior=1, siguiente=0 | 0.50 s | `evidencias/TC-017/` |
| TC-040 | Encontrar resultados sin importar tildes ni mayúsculas | P2 | ✅ PASSED | Los 3 términos devuelven la misma guía | Guía encontrada: {"pokemon":true,"POKÉMON":true,"Pokémon":true} | 0.47 s | `evidencias/TC-040/` |
| TC-044 | No devolver todo el catálogo con inyección o comodines | P2 | ✅ PASSED | Sin error 500; no devuelve todo el catálogo | Resultados: {"' OR 1=1 --":"HTTP 200, 0 resultados","%":"HTTP 200, 0 resultados","_":"HTTP 200, 0 resultados"} | 0.44 s | `evidencias/TC-044/` |
| TC-042 | Validar la longitud del término de búsqueda | P2 | ✅ PASSED | 1 → "Escribe al menos 2 caracteres"; 2 y 100 buscan; 101 se recorta o avisa | {"1":"aviso=true, término mostrado de 1 caracteres","2":"aviso=false, término mostrado de 2 caracteres","100":"aviso=false, término mostrado de 100 caracteres","101":"aviso=false, término mostrado de 100 caracteres"} | 0.50 s | `evidencias/TC-042/` |
| TC-045 | Mostrar el estado vacío sin resultados | P2 | ✅ PASSED | "No encontramos resultados para «zzqxjuego»" | Mensaje: "No encontramos resultados para «zzqxjuego»" | 0.24 s | `evidencias/TC-045/` |
| TC-011 | Bloquear la cuenta al quinto intento fallido | P2 | ✅ PASSED | Tras 4 fallos entra; tras 5 fallos la cuenta queda bloqueada | Tras 4 fallos, login correcto → HTTP 200; 5 fallos → [401,401,401,401,401]; login correcto después → HTTP 401 "This user is locked due to having too many failed login attempts." | 0.77 s | `evidencias/TC-011/` |
| TC-012 | Rechazar la contraseña correcta durante el bloqueo | P2 | ❌ FAILED | HTTP 401 (o 423) con mensaje genérico; no entra | Login correcto con cuenta bloqueada → HTTP 401: "This user is locked due to having too many failed login attempts."; Mensaje genérico de credenciales erróneas: "The email or password provided is incorrect."; Web muestra: "Correo o contraseña incorrectos" | 0.43 s | `evidencias/TC-012/` |
| TC-010 | Mostrar el mismo mensaje con correo inexistente o contraseña errónea | P2 | ✅ PASSED | Ambos HTTP 401 con mensaje idéntico "Correo o contraseña incorrectos" | Contraseña errónea → HTTP 401 "The email or password provided is incorrect."; correo inexistente → HTTP 401 "The email or password provided is incorrect."; Web muestra: "Correo o contraseña incorrectos" | 0.42 s | `evidencias/TC-010/` |
| TC-014 | Impedir inyección SQL en el login | P2 | ✅ PASSED | HTTP 400/401; sin token; sin error 500 | Login con inyección → HTTP 401; token entregado: false | 0.02 s | `evidencias/TC-014/` |
| TC-009 | Iniciar sesión con credenciales correctas | P2 | ✅ PASSED | HTTP 200 con token; /me devuelve a Ana | Login de Ana → HTTP 200, token: *** (presente); /me → lector.ana@ludaria.test | 0.11 s | `evidencias/TC-009/` |
| TC-013 | Invalidar la sesión al cerrar sesión | P2 | ✅ PASSED | /me sin usuario; PATCH → HTTP 401 | Logout → HTTP 200; /me → user = null; toggle → HTTP 401 | 0.15 s | `evidencias/TC-013/` |
| TC-001 | Registrar una cuenta de lector con datos válidos | P3 | ✅ PASSED | HTTP 201; role = "lector"; /me devuelve el usuario (sesión iniciada) | Registro web → HTTP 201, rol = lector; redirige a /perfil con sesión de "ANA_PEREZ" | 0.56 s | `evidencias/TC-001/` |
| TC-002 | Validar el límite inferior de longitud de contraseña | P3 | ✅ PASSED | 7 → HTTP 400 en campo password; 8 → HTTP 201 | 7 caracteres → HTTP 400 "La contraseña debe tener entre 8 y 128 caracteres, con al menos una letra y un número"; 8 caracteres → HTTP 201 | 0.11 s | `evidencias/TC-002/` |
| TC-003 | Validar el límite superior de longitud de contraseña | P3 | ✅ PASSED | 128 → HTTP 201; 129 → HTTP 400 | 128 caracteres → HTTP 201; 129 caracteres → HTTP 400 "La contraseña debe tener entre 8 y 128 caracteres, con al menos una letra y un número" | 0.10 s | `evidencias/TC-003/` |
| TC-004 | Rechazar contraseña sin número o sin letra | P3 | ✅ PASSED | HTTP 400 "La contraseña debe tener al menos una letra y un número" | Solo letras → HTTP 400 "La contraseña debe tener entre 8 y 128 caracteres, con al menos una letra y un número"; solo números → HTTP 400 "La contraseña debe tener entre 8 y 128 caracteres, con al menos una letra y un número" | 0.03 s | `evidencias/TC-004/` |
| TC-005 | Rechazar correo duplicado con distinta capitalización | P3 | ❌ FAILED | HTTP 400 "Este correo ya está en uso" | Correo en mayúsculas ya registrado → HTTP 400 "A user with the given email is already registered." | 0.07 s | `evidencias/TC-005/` |
| TC-006 | Normalizar el correo a minúsculas y sin espacios | P3 | ✅ PASSED | HTTP 201; email guardado = luis.gomez@ludaria.test | HTTP 201; correo guardado = "luis.gomez@ludaria.test" | 0.10 s | `evidencias/TC-006/` |
| TC-008 | Validar la longitud del nombre de usuario | P3 | ✅ PASSED | 2 y 21 → HTTP 400; 3 y 20 → HTTP 201 | Longitud → HTTP: {"2":400,"3":201,"20":201,"21":400} | 0.18 s | `evidencias/TC-008/` |
| TC-038 | Rechazar un slug duplicado sin importar mayúsculas | P3 | ✅ PASSED | HTTP 400 "El slug ya existe" | Slug duplicado en mayúsculas → HTTP 400 "El slug ya existe" | 0.12 s | `evidencias/TC-038/` |
| TC-039 | Impedir eliminar un juego con guías | P3 | ✅ PASSED | HTTP 400 "El juego tiene guías asociadas"; juego intacto | DELETE juego con guías → HTTP 400 "El juego tiene guías asociadas"; juego sigue existiendo: true | 0.12 s | `evidencias/TC-039/` |
| TC-029 | Mostrar la ficha de juego con datos y trofeos | P3 | ✅ PASSED | Portada, desarrollador FromSoftware, fecha 21/06/2024, plataformas, dificultad, horas; trofeos con tipo y rareza % | Ficha técnica: FICHA TÉCNICA DESARROLLADOR FromSoftware EDITOR Bandai Namco PLATAFORMAS PS5, PC, Xbox Series X/S DIFICULTAD 8.9/10 TIEMPO AL 100 % 45 horas; Trofeos: 3 → ["🥇 SEÑOR DEL ÁRBOL SOMBRÍO ORO Derrota al Consorte Prometido Radahn. 12.4% de jugadores","🥈 CAZADOR DE FRAGMENTOS PLATA Consume los 50 fragmentos del Árbol Sombrío. 18.1% de jugadores","🥈 EL SANTO TRINA PLATA Escucha las palabras finales de Santa Trina. 22.8% de jugadores"]; Cabecera: EL ACTION RPG · SOULSLIKE · MUNDO ABIERTO ELDEN RING: SHADOW OF THE ERDTREE La expansión de Elden Ring lleva al Sinluz a la Tierra Sombría tras los pasos de Miquella. Lanzamiento: 21 jun 2024 🏆 3 TROFEOS | 0.37 s | `evidencias/TC-029/` |
| TC-031 | Validar rangos de dificultad y rareza al guardar | P3 | ✅ PASSED | 10.1 → HTTP 400; 10.0 → HTTP 200; 100.1 → HTTP 400; 0 → HTTP 400 | dificultad 10.1 → 400; 10.0 → 200; rareza 100.1 → 400; horas 0 → 400 | 0.20 s | `evidencias/TC-031/` |
| TC-032 | Responder 404 a un juego inexistente o en borrador | P3 | ✅ PASSED | Página 404 propia en ambos | /juegos/no-existe → HTTP 404; /juegos/hollow-knight-silksong → HTTP 404; página 404 propia: true | 0.41 s | `evidencias/TC-032/` |

## 3. Detalle de Defectos Encontrados

| ID | Caso | Prioridad | Severidad | Defecto |
|---|---|:-:|:-:|---|
| DEF-01 | TC-037 | P1 | Media | El editor intenta cambiarse el rol a admin: la API responde **HTTP 200** e ignora el campo en silencio, en vez de **403** (HU-006 CA5). |
| DEF-02 | TC-025 | P1 | Media | `PATCH` sobre el progreso de otro usuario responde **403** en vez de **404** (D-13, RT-03). El `GET` sí responde 404. |
| DEF-03 | TC-027 | P1 | Baja | `POST /api/progress` sin sesión responde **403** en vez de **401** (RT-01). El endpoint `/toggle` sí responde 401. |
| DEF-04 | TC-036 | P1 | Baja | El lector que entra a `/admin` ve el mensaje en **inglés** ("Unauthorized, this user does not have access…") en vez de "No tienes acceso" (D-16). El acceso **sí** se bloquea y la API responde 403. |
| DEF-05 | TC-012 | P2 | Media | Con la cuenta bloqueada, la API de login responde **"This user is locked due to having too many failed login attempts."**, distinto del mensaje genérico. Permite **enumerar cuentas** (RNF-005, D-05). La web sí muestra el texto genérico. |
| DEF-06 | TC-005 | P3 | Baja | El correo duplicado responde en **inglés** ("A user with the given email is already registered.") en vez de "Este correo ya está en uso" (HU-001 CA3). |

### DEF-01 · TC-037 · Severidad Media

- **Descripción:** El editor intenta cambiarse el rol a admin: la API responde **HTTP 200** e ignora el campo en silencio, en vez de **403** (HU-006 CA5).
- **Pasos de reproducción:** 1. Iniciar sesión como editor.bruno. 2. `PATCH /api/users/<id propio>` con `{"role":"admin"}`.
- **Resultado obtenido:** HTTP 200; el rol sigue en `editor` (no hay escalada de privilegios).
- **Causa raíz preliminar:** El *field-level access* de Payload (`access.update` del campo `role`) descarta el campo sin error.
- **Corrección sugerida:** Hook `beforeChange` en `users` que lance `Forbidden` (403) si llega `role` y quien edita no es admin.
- **Evidencia:** `evidencias/TC-037/request_response.json`, `consola_logs.txt`, `captura_o_resumen.md`

### DEF-02 · TC-025 · Severidad Media

- **Descripción:** `PATCH` sobre el progreso de otro usuario responde **403** en vez de **404** (D-13, RT-03). El `GET` sí responde 404.
- **Pasos de reproducción:** 1. Diego marca un paso. 2. Ana envía `PATCH /api/progress/<id de Diego>`.
- **Resultado obtenido:** HTTP 403 "You are not allowed to perform this action."; el progreso de Diego no cambia.
- **Causa raíz preliminar:** En `update` por ID, Payload responde `Forbidden` cuando el filtro de acceso excluye el documento: revela que el ID existe.
- **Corrección sugerida:** Responder `NotFound` en el handler de acceso o encapsular la edición en el endpoint `/toggle`.
- **Evidencia:** `evidencias/TC-025/request_response.json`, `consola_logs.txt`, `captura_o_resumen.md`

### DEF-03 · TC-027 · Severidad Baja

- **Descripción:** `POST /api/progress` sin sesión responde **403** en vez de **401** (RT-01). El endpoint `/toggle` sí responde 401.
- **Pasos de reproducción:** 1. Sin sesión, `POST /api/progress` con `{guide, completedSteps}`.
- **Resultado obtenido:** HTTP 403.
- **Causa raíz preliminar:** Payload devuelve 403 para cualquier acceso denegado; no distingue "sin sesión".
- **Corrección sugerida:** Lanzar `UnauthorizedError` en `access.create` cuando `req.user` es nulo.
- **Evidencia:** `evidencias/TC-027/request_response.json`, `consola_logs.txt`, `captura_o_resumen.md`

### DEF-04 · TC-036 · Severidad Baja

- **Descripción:** El lector que entra a `/admin` ve el mensaje en **inglés** ("Unauthorized, this user does not have access…") en vez de "No tienes acceso" (D-16). El acceso **sí** se bloquea y la API responde 403.
- **Pasos de reproducción:** 1. Iniciar sesión como lector.ana. 2. Abrir `/admin`.
- **Resultado obtenido:** Pantalla "Unauthorized…" en inglés.
- **Causa raíz preliminar:** El panel de Payload no tiene configurado el idioma español.
- **Corrección sugerida:** Agregar `i18n: { supportedLanguages: { es } }` (`@payloadcms/translations/languages/es`) o una vista de "sin acceso" propia.
- **Evidencia:** `evidencias/TC-036/request_response.json`, `consola_logs.txt`, `captura_o_resumen.md`

### DEF-05 · TC-012 · Severidad Media

- **Descripción:** Con la cuenta bloqueada, la API de login responde **"This user is locked due to having too many failed login attempts."**, distinto del mensaje genérico. Permite **enumerar cuentas** (RNF-005, D-05). La web sí muestra el texto genérico.
- **Pasos de reproducción:** 1. 5 logins fallidos con lector.diego. 2. Login con la contraseña correcta.
- **Resultado obtenido:** HTTP 401 con mensaje de bloqueo específico.
- **Causa raíz preliminar:** Mensaje nativo de Payload `LockedAuth`.
- **Corrección sugerida:** Unificar el mensaje en un `afterError` de la colección `users` o en un endpoint de login propio.
- **Evidencia:** `evidencias/TC-012/request_response.json`, `consola_logs.txt`, `captura_o_resumen.md`

### DEF-06 · TC-005 · Severidad Baja

- **Descripción:** El correo duplicado responde en **inglés** ("A user with the given email is already registered.") en vez de "Este correo ya está en uso" (HU-001 CA3).
- **Pasos de reproducción:** 1. `POST /api/users` con `ANA.PEREZ@LUDARIA.TEST` (ya registrado en minúsculas).
- **Resultado obtenido:** HTTP 400 con mensaje en inglés. La normalización a minúsculas sí funcionó: detecta el duplicado.
- **Causa raíz preliminar:** Mensaje nativo de Payload para `email` único.
- **Corrección sugerida:** Validación propia de unicidad en el campo `email` con mensaje en español (igual que `username`).
- **Evidencia:** `evidencias/TC-005/request_response.json`, `consola_logs.txt`, `captura_o_resumen.md`

## 4. Trazabilidad de Riesgos (Fase 1 → Fase 5)

| Riesgo crítico (Fase 1) | Casos (Fase 2) | RBT (Fase 3) | Resultado (Fase 5) |
|---|---|:-:|---|
| EC-01-09 Escalada de rol en el registro | TC-007 | R = 20 · P1 | ✅ El registro con `role: admin` crea un lector |
| EC-05-01 Editor publica por API | TC-034 | R = 25 · P1 | ✅ HTTP 403, la guía sigue en borrador |
| EC-05-04 Editor se cambia el rol | TC-037 | R = 25 · P1 | ⚠️ Rol protegido, pero responde 200 (DEF-01) |
| EC-02-08 / EC-05-03 Borrador por API (`?draft=true`) | TC-018 | R = 25 · P1 | ✅ 0 borradores expuestos |
| EC-04-07 Borrador en la ficha | TC-030 | R = 25 · P1 | ✅ Solo la guía publicada |
| EC-06-08 Borrador en la búsqueda | TC-041 | R = 25 · P1 | ✅ No aparece |
| EC-03-08/09 IDOR en el progreso | TC-025 | R = 20 · P1 | ⚠️ Sin fuga ni cambio, pero PATCH responde 403 (DEF-02) |
| EC-03-10 Progreso a nombre de otro | TC-026 | R = 20 · P1 | ✅ Se guarda a nombre de quien está autenticado |
| EC-03-02 Redondeo (1/3, 199/200) | TC-022 | R = 16 · P1 | ✅ 33 %, 66 %, 99 % |
| EC-03-04/07 Doble clic e IDs repetidos | TC-024 | R = 16 · P1 | ✅ 1 documento, sin duplicados ni IDs falsos |
| EC-02-07 / EC-06-06 XSS | TC-019, TC-043 | R = 15 · P2 | ✅ Se muestra como texto, sin ejecución |
| EC-06-04 Comodines `%` y `_` | TC-044 | R = 12 · P2 | ✅ 0 resultados |
| EC-01-10 Enumeración de cuentas | TC-010, TC-012 | R = 10 · P2 | ⚠️ El bloqueo revela la cuenta (DEF-05) |

## 5. Smoke P4 · Rendimiento (RT-07)

La estrategia RBT (área #14) planificó un smoke de rendimiento. Se ejecutó el **15 de diciembre de 2026**, después de la corrida funcional del 10 de diciembre, sobre la versión de producción (`next build` + `next start`), con Lighthouse 12.8.2 y datos semilla recargados. No es un caso TC-XXX: no se suma a los 45 casos ni cambia el % de éxito.

**Resultado: ✅ PASSED con una observación en móvil.**

| Página | LCP escritorio (criterio ≤ 2,5 s) | Estado | LCP móvil (informativo) |
|---|:-:|:-:|:-:|
| Portada `/` | 0,60 s | ✅ | 2,83 s |
| Guía de ejemplo (8 pasos) | 0,64 s | ✅ | 2,95 s |
| Guía de 200 pasos | 0,65 s | ✅ | 2,96 s |
| Ficha de juego | 0,61 s | ✅ | 2,81 s |

Cada valor es la mediana de 3 corridas.

| Endpoint | Muestras | p50 | p95 (criterio ≤ 500 ms) | Estado |
|---|:-:|:-:|:-:|:-:|
| `GET /api/guides` (listado) | 100 | 11,5 ms | 13,5 ms | ✅ |
| `GET /api/guides` (guía de 200 pasos) | 100 | 8,8 ms | 10,9 ms | ✅ |
| `GET /api/games` | 100 | 3,5 ms | 4,5 ms | ✅ |
| `GET /api/news` | 100 | 3,8 ms | 4,8 ms | ✅ |
| `POST /api/progress/toggle` | 100 | 21,9 ms | 27,6 ms | ✅ |
| `POST /api/users/login` | 30 | 71,5 ms | 80,3 ms | ✅ |

- **OBS-01 · LCP en móvil por encima de 2,5 s:** con el perfil móvil de Lighthouse (CPU y red limitadas), las 4 páginas quedan entre 2,81 y 2,96 s. No se registra como defecto porque la meta se acordó para **escritorio** (pregunta 4 de la HU-002 base en `01_auditoria-requisitos.md`), pero RT-07 no aclara el dispositivo. Como la guía se consulta en el móvil mientras se juega, el PO debe decidir si la meta también aplica ahí.
- **Límites de la medición:** un solo equipo (Ryzen 7 9700X), servidor y cliente en la misma máquina, peticiones en serie y pocos datos. No es una prueba de carga ni predice los tiempos en internet.
- **Evidencia:** `evidencias/SMOKE-P4/` (resumen, log, JSON con todas las corridas y 4 reportes HTML de Lighthouse). Se repite con `node qa-tests/p4-rendimiento.mjs` desde `web/`.

## 6. Notas de la Ejecución

- **Corridas previas de preparación (descartadas):** antes de la corrida oficial se hicieron dos corridas de puesta a punto. Revelaron un **defecto de preparación del ambiente**: el hook que fuerza el rol "lector" en el registro también se aplicaba al script de semilla, así que **todas las cuentas semilla quedaron como lectores** (incluidos el editor y la administradora). Se corrigió en `web/src/collections/Users.ts` (el hook ya no actúa sobre la API local) y se verificó en la base de datos antes de la corrida oficial. También se ajustó la suite: (1) modo `default` en vez de `serial`, para que un fallo no salte los casos siguientes; (2) autenticación de la API con `Authorization: JWT`, porque Payload ignora la cookie sin cabecera `Origin` (protección CSRF); (3) lectura de `textContent` en lugar de `innerText` donde el CSS pasa el texto a mayúsculas.
- **Cero evidencias falsas:** los resultados de los 45 casos provienen de la corrida oficial y los de rendimiento, del smoke P4. `_resultados.jsonl` y `_playwright-report.json` en `evidencias/` son la salida cruda.
- **Anonimización:** los tokens JWT, contraseñas y cabeceras de autorización aparecen como `***` en todos los `request_response.json` y logs. Las cuentas son ficticias (`@ludaria.test`).
- **Sesiones exploratorias (SBTM):** los 3 charters de `04_plan-exploratorio.md` quedan **pendientes de ejecución manual**. Varias hipótesis ya quedaron cubiertas por casos formales: HYP-01 (TC-034), HYP-02 (TC-037), HYP-03 (TC-007), HYP-04 (TC-025), HYP-07 (TC-018), HYP-12 (TC-044), HYP-13 (TC-040) e HYP-14 (TC-024).
- **Riesgo residual (Fase 3):** responsive (P3, #13) no tiene caso formal en esta corrida. Rendimiento (P4) se cubrió con un smoke (sección 5), sin pruebas de carga.

## 7. Estructura de Evidencias

```text
resultados_qa/evidencias/
├── TC-033/
│   ├── request_response.json
│   ├── consola_logs.txt
│   ├── captura_o_resumen.md
│   └── *.png (casos de UI)
├── TC-034/
│   ├── request_response.json
│   ├── consola_logs.txt
│   ├── captura_o_resumen.md
│   └── *.png (casos de UI)
├── … (45 carpetas TC-XXX en total)
├── SMOKE-P4/
│   ├── request_response.json
│   ├── consola_logs.txt
│   ├── captura_o_resumen.md
│   └── lighthouse_*.html
├── _resultados.jsonl
└── _playwright-report.json
```

# Historias de Usuario Refinadas — LUDARIA

| Campo | Valor |
|---|---|
| Versión | 2.0 (refinada tras la Fase 1 y el Quality Gate 1) |
| Fecha | 10 de diciembre de 2026 |
| Base | `docs/HU-base-ludaria.md` v1.0 |
| Auditoría | `resultados_qa/01_auditoria-requisitos.md` |
| Decisiones | Todas las propuestas del Gate 1 fueron **aceptadas por el PO** el 10/12/2026 (D-01 a D-24) |
| Stack | Next.js + Payload CMS 3 + PostgreSQL |

---

## 1. Decisiones del Product Owner (Gate 1)

| ID | Tema | Decisión |
|---|---|---|
| D-01 | Contraseña | 8 a 128 caracteres; al menos una letra y un número. |
| D-02 | Bloqueo | 5 intentos fallidos seguidos → cuenta bloqueada 15 minutos; se cuentan por cuenta; un login correcto reinicia el contador. |
| D-03 | Nombre de usuario | 3 a 20 caracteres; letras sin tildes, números y `_`; único sin distinguir mayúsculas. |
| D-04 | Correo | Se guarda en minúsculas y sin espacios al inicio/final; único. |
| D-05 | Mensaje de login fallido | Siempre "Correo o contraseña incorrectos", también durante el bloqueo. |
| D-06 | Sesión | Expira tras 2 horas sin actividad. |
| D-07 | Confirmación de correo | Fuera del MVP. |
| D-08 | Rol en el registro | El registro público ignora cualquier campo `role`; siempre crea Lector. |
| D-09 | Cálculo de progreso | `floor(completados / total × 100)`; 0 pasos → 0 %. |
| D-10 | Guardado de progreso | Cada clic guarda en el servidor; sin botón "Guardar". Si falla, la casilla vuelve a su estado y se muestra un error. |
| D-11 | Identidad de pasos | Cada paso tiene un ID estable; el progreso guarda IDs, no posiciones. |
| D-12 | Cambios en la guía | Paso eliminado → sale del cálculo; pasos nuevos → el % se recalcula. |
| D-13 | Privacidad del progreso | Solo el dueño lo ve y modifica; el Administrador solo desde el panel. Pedir progreso ajeno → 404. |
| D-14 | Login desde "marcar paso" | Tras iniciar sesión vuelve a la misma guía, sin marcar el paso automáticamente. |
| D-15 | Rol Editor | Crea y edita juegos, guías y noticias; nunca publica, despublica ni elimina (panel y API → 403). Sus ediciones sobre contenido publicado quedan como borrador. |
| D-16 | Acceso al panel | Lector en `/admin` ve "No tienes acceso"; la API le responde 403. |
| D-17 | Slug | Se genera desde el título (minúsculas, sin tildes, espacios → guiones); editable; único sin distinguir mayúsculas. |
| D-18 | Eliminar juego | No se puede eliminar un juego con guías asociadas. |
| D-19 | Edición concurrente | Gana el último guardado (riesgo residual aceptado). |
| D-20 | Publicación programada | Fuera del MVP. |
| D-21 | Búsqueda | En título y resumen; ignora tildes y mayúsculas; término de 2 a 100 caracteres; página `/buscar?q=`; máximo 20 resultados por tipo, agrupados en Juegos, Guías y Noticias. |
| D-22 | Ficha de juego | Rareza en % con un decimal (0,0–100,0), cargada a mano; dificultad de 0 a 10 con un decimal; solo guías publicadas, la más reciente primero; "Seguir juego" fuera del MVP. |
| D-23 | Guía | Borrador o inexistente → 404 al público; juego despublicado → sus guías también se ocultan; alerta de perdible antes del contenido del paso y contador por capítulo en el índice; sin "anterior" en el primer capítulo ni "siguiente" en el último. |
| D-24 | Horas de QA | 40 horas para la Fase 3. |

## 2. Reglas transversales (aplican a todas las HU)

| ID | Regla |
|---|---|
| RT-01 | Sin sesión en un endpoint protegido → **401**. |
| RT-02 | Con sesión pero sin permiso → **403**. |
| RT-03 | Recurso inexistente, en borrador (para el público) o ajeno (progreso) → **404**. |
| RT-04 | Datos inválidos → **400** con mensaje por campo. |
| RT-05 | El contenido en borrador no aparece en la web, la búsqueda ni la API pública. |
| RT-06 | Los textos se recortan; solo espacios = vacío. |
| RT-07 | Rendimiento: páginas públicas con LCP ≤ 2,5 s; API ≤ 500 ms (p95), con los datos de ejemplo del ambiente QA. |
| RT-08 | Todo texto ingresado por usuarios o editores se muestra escapado (sin ejecución de HTML/JS). |

---

## HU-001 · Registro de cuenta de lector

* **Trazabilidad:** RF-001.01, RF-001.05, RF-001.06, RNF-001, RN-006 · D-01, D-03, D-04, D-07, D-08 | **Prioridad:** P0
* **Historia:** *Como* visitante de Ludaria, *quiero* crear una cuenta con usuario, correo y contraseña, *para* poder guardar mi progreso en las guías.

**Reglas de negocio**
1. Usuario: 3–20 caracteres, `[A-Za-z0-9_]`, único sin distinguir mayúsculas (D-03).
2. Correo: formato válido, se guarda en minúsculas y recortado, único (D-04).
3. Contraseña: 8–128 caracteres, con al menos una letra y un número (D-01); se guarda con hash.
4. La cuenta creada siempre tiene rol **Lector**; cualquier `role` enviado se ignora (D-08).
5. No se exige confirmar el correo (D-07).

**Criterios de aceptación**
- **CA1:** Con datos válidos se crea la cuenta (API **201**), con rol Lector, y el usuario queda con sesión iniciada.
- **CA2:** Contraseña de 7 o 129 caracteres, o sin número, o sin letra → **400** con mensaje en el campo contraseña.
- **CA3:** Correo o usuario ya registrados (sin importar mayúsculas) → **400** "Este correo/usuario ya está en uso".
- **CA4:** `"  Ana@Mail.COM "` se guarda como `ana@mail.com`.
- **CA5:** Un registro con `"role":"admin"` en el payload crea un **Lector**.
- **CA6:** Campos vacíos o solo espacios → **400** "Campo obligatorio".

---

## HU-002 · Inicio y cierre de sesión con bloqueo por intentos

> **Nueva HU:** se separó de la HU-001 base (fallaba **S** de INVEST).

* **Trazabilidad:** RF-001.02, RF-001.03, RF-001.04, RNF-004, RNF-005 · D-02, D-05, D-06, D-14 | **Prioridad:** P0
* **Historia:** *Como* lector registrado, *quiero* iniciar y cerrar sesión de forma segura, *para* acceder a mi progreso sin que otros puedan entrar a mi cuenta.

**Reglas de negocio**
1. 5 intentos fallidos seguidos → cuenta bloqueada **15 minutos**; un login correcto antes del 5.º reinicia el contador (D-02).
2. Mensaje de error único: "Correo o contraseña incorrectos", también durante el bloqueo (D-05).
3. La sesión expira tras **2 horas** sin actividad (D-06).
4. Si el login viene de "marcar paso", al entrar vuelve a la misma guía (D-14).

**Criterios de aceptación**
- **CA1:** Credenciales correctas → **200**, sesión iniciada y redirección al perfil (o a la guía de origen).
- **CA2:** Credenciales incorrectas → **401** con el mensaje genérico; el mismo mensaje si el correo no existe.
- **CA3:** Intentos fallidos 1 a 4 → mensaje genérico; el 5.º bloquea la cuenta.
- **CA4:** Con la cuenta bloqueada, incluso la contraseña correcta es rechazada hasta que pasen 15 min.
- **CA5:** Cerrar sesión invalida la sesión: un request posterior a un endpoint protegido → **401**.
- **CA6:** Un intento de inyección (`' OR 1=1 --`) en correo o contraseña → **401**/**400**, nunca acceso.
- `[SUPUESTO]` La duración exacta de la sesión (2 h) se verifica por configuración, no esperando 2 horas reales.

---

## HU-003 · Consultar una guía del 100% con alertas de perdibles

* **Trazabilidad:** RF-004.01–RF-004.06, RF-004.08, RN-005, RNF-003 · D-23, RT-03, RT-07, RT-08 | **Prioridad:** P0
* **Historia:** *Como* jugador (visitante o lector), *quiero* leer una guía del 100% por capítulos y pasos, con avisos de los pasos perdibles, *para* completar el juego sin perder ningún trofeo.

**Reglas de negocio**
1. URL por slug: `/guias/<slug>`.
2. Capítulos y pasos se muestran según su campo `order`, ascendente.
3. Un paso perdible muestra **antes** de su contenido el badge "PERDIBLE" y el bloque de alerta con el texto `missableWarning`.
4. El índice muestra por capítulo: número de pasos y número de perdibles (si es > 0).
5. Guía en borrador o inexistente → **404**. Guía publicada de un juego despublicado → **404** (D-23).
6. Sin "anterior" en el primer capítulo; sin "siguiente" en el último.

**Criterios de aceptación**
- **CA1:** La guía muestra título, juego, fecha de actualización, resumen e índice.
- **CA2:** Los pasos aparecen en el orden definido.
- **CA3:** Cada paso perdible muestra su alerta antes del contenido; el índice muestra el contador de perdibles del capítulo.
- **CA4:** La navegación anterior/siguiente respeta los extremos.
- **CA5:** Una guía en borrador responde **404** en la web y en `GET /api/guides`.
- **CA6:** Un script en la descripción de un paso se muestra como texto y no se ejecuta.
- **CA7:** LCP ≤ 2,5 s con la guía de ejemplo.
- **CA8:** En móvil (375 px) la alerta de perdible es visible completa.

---

## HU-004 · Marcar mi progreso en una guía

* **Trazabilidad:** RF-005.01–RF-005.05, RN-003, RN-004, RNF-011 · D-09–D-14, RT-01, RT-03 | **Prioridad:** P0
* **Historia:** *Como* lector registrado, *quiero* marcar los pasos de una guía que ya completé, *para* saber cuánto me falta para el 100%.

**Reglas de negocio**
1. Porcentaje = `floor(completados / total × 100)`; guía sin pasos = 0 % (D-09).
2. Cada clic guarda en el servidor; si falla, la casilla se revierte y aparece un error (D-10).
3. El progreso guarda IDs de pasos únicos; IDs repetidos o ajenos a la guía se descartan (D-11, RNF-011).
4. Pasos eliminados salen del cálculo; pasos nuevos lo recalculan (D-12).
5. Solo el dueño lee y modifica su progreso; otro usuario recibe **404** (D-13).
6. Visitante que marca un paso → se le pide iniciar sesión y vuelve a la guía (D-14).

**Criterios de aceptación**
- **CA1:** Marcar un paso lo guarda y actualiza el % al instante.
- **CA2:** Desmarcar un paso baja el %.
- **CA3:** Guía de 3 pasos: 0 → 0 %, 1 → 33 %, 2 → 66 %, 3 → 100 %. Guía de 200 pasos con 199 → 99 %.
- **CA4:** Tras cerrar sesión y volver a entrar, el progreso se mantiene.
- **CA5:** Marcar el mismo paso dos veces seguidas (doble clic) no lo duplica.
- **CA6:** `GET` o `PATCH` sobre el progreso de otro usuario → **404**; `POST` con `user` ajeno crea el progreso a nombre del usuario autenticado.
- **CA7:** Sin sesión, `PATCH`/`POST` de progreso → **401**; en la web se pide iniciar sesión.
- **CA8:** Si el guardado falla (sin red), la casilla vuelve a su estado y aparece "No se pudo guardar tu progreso".
- `[SUPUESTO]` Dos pestañas de la misma cuenta marcando pasos distintos: ambos cambios se conservan (el servidor fusiona por ID de paso).

---

## HU-005 · Ficha de juego con trofeos y guías

* **Trazabilidad:** RF-003.01–RF-003.04, RN-007 · D-22, RT-03 | **Prioridad:** P0
* **Historia:** *Como* jugador, *quiero* ver la ficha de un juego con sus datos, trofeos y guías, *para* decidir qué guía seguir y cuánto me costará el platino.

**Reglas de negocio**
1. URL por slug: `/juegos/<slug>`.
2. Dificultad: 0,0 a 10,0. Rareza de trofeo: 0,0 a 100,0 %. Horas al 100 %: > 0 (D-22).
3. Solo se listan guías **publicadas**, la más reciente primero.
4. Juego en borrador o inexistente → página 404 propia.
5. Sin guías → "Aún no hay guías para este juego". Sin trofeos → "Este juego aún no tiene trofeos registrados".

**Criterios de aceptación**
- **CA1:** La ficha muestra portada, título, desarrollador, editor, fecha, plataformas, dificultad y horas al 100 %.
- **CA2:** Los trofeos se listan con tipo (platino/oro/plata/bronce) y rareza en %.
- **CA3:** Una guía en borrador del juego no aparece en la ficha.
- **CA4:** Dificultad −0,1 o 10,1; rareza 100,1; horas 0 → **400** al guardar en el panel/API.
- **CA5:** `/juegos/no-existe` y `/juegos/<slug de borrador>` → 404.
- **CA6:** Estados vacíos con los textos definidos.

---

## HU-006 · Crear contenido y publicarlo según el rol

* **Trazabilidad:** RF-002.01–RF-002.05, RF-007.01–RF-007.03, RF-007.05, RN-001, RN-002 · D-15–D-20, RT-02, RT-05 | **Prioridad:** P0
* **Historia:** *Como* miembro del equipo editorial, *quiero* crear juegos, guías y noticias como borrador y que solo el Administrador los publique, *para* que el público vea únicamente contenido revisado.

**Reglas de negocio — matriz de permisos**

| Operación | Visitante | Lector | Editor | Administrador |
|---|:-:|:-:|:-:|:-:|
| Leer publicado | ✅ | ✅ | ✅ | ✅ |
| Leer borrador | ❌ 404 | ❌ 404 | ✅ | ✅ |
| Entrar a `/admin` | ❌ login | ❌ 403 | ✅ | ✅ |
| Crear / editar | ❌ 401 | ❌ 403 | ✅ (queda en borrador) | ✅ |
| Publicar / despublicar | ❌ 401 | ❌ 403 | ❌ 403 | ✅ |
| Eliminar | ❌ 401 | ❌ 403 | ❌ 403 | ✅ (excepto juego con guías → 400) |
| Cambiar roles | ❌ 401 | ❌ 403 | ❌ 403 | ✅ |

1. Todo contenido nuevo nace en **Borrador**.
2. Slug autogenerado desde el título, editable, único sin distinguir mayúsculas (D-17).
3. Se registra `createdBy`, `updatedBy` y fechas; visibles en el panel.
4. Edición concurrente: gana el último guardado (D-19).

**Criterios de aceptación**
- **CA1:** El Editor crea una guía y queda en Borrador.
- **CA2:** El Editor no ve el botón "Publicar"; `PATCH {"_status":"published"}` con su sesión → **403**.
- **CA3:** El Administrador publica y la guía aparece en la web; al despublicar, la URL responde 404.
- **CA4:** El Lector en `/admin` ve "No tienes acceso"; `POST /api/news` con su sesión → **403**.
- **CA5:** El Editor intenta `PATCH /api/users/<su id> {"role":"admin"}` → **403**.
- **CA6:** Slug duplicado (`Elden-Ring` vs `elden-ring`) → **400** "El slug ya existe".
- **CA7:** Título vacío o solo espacios → **400**.
- **CA8:** El Administrador intenta eliminar un juego con guías → **400** "El juego tiene guías asociadas".
- **CA9:** El panel muestra quién y cuándo hizo el último cambio.

---

## HU-007 · Buscar juegos, guías y noticias

* **Trazabilidad:** RF-009.01, RF-009.02, RF-009.04, RNF-003 · D-21, RT-05, RT-08 | **Prioridad:** P1
* **Historia:** *Como* visitante, *quiero* buscar por texto en todo el portal, *para* encontrar rápido la guía o la noticia que necesito.

**Reglas de negocio**
1. Busca en título y resumen, sin distinguir tildes ni mayúsculas.
2. Término recortado de 2 a 100 caracteres; con menos de 2 se muestra "Escribe al menos 2 caracteres".
3. Página de resultados `/buscar?q=<término>`, agrupada en Juegos, Guías y Noticias, máximo 20 por grupo.
4. Solo contenido publicado.
5. Sin resultados: "No encontramos resultados para «término»".
6. El término se muestra escapado; los caracteres `%` y `_` se tratan como texto.

**Criterios de aceptación**
- **CA1:** `pokemon`, `POKÉMON` y `Pokémon` devuelven los mismos resultados.
- **CA2:** El título de un borrador como término no lo devuelve.
- **CA3:** Término de 1 carácter → aviso; de 101 → se recorta a 100 o se rechaza con aviso.
- **CA4:** `q=<script>alert(1)</script>` se muestra como texto, sin ejecutarse.
- **CA5:** `q=' OR 1=1 --` y `q=%` no devuelven todo el catálogo ni error 500.
- **CA6:** Estado vacío con el texto definido.
- **CA7:** La barra de búsqueda está en el encabezado de todas las páginas públicas.

---

## 3. Historial de cambios respecto a la versión base

| HU base | HU refinada | Cambio | Por qué |
|---|---|---|---|
| HU-001 | HU-001 + **HU-002** | Se dividió en registro y sesión | Fallaba **S** de INVEST (4 flujos) |
| HU-001 CA2 | HU-001 RN-3 | "Segura" → 8–128, letra y número | Ambigüedad sin métrica |
| HU-001 CA3 | HU-001 CA3 / HU-002 CA2 | Mensaje de duplicado en registro; genérico en login | Contradicción con RNF-005 |
| HU-001 CA5 | HU-002 RN-1 | "Varios / un rato" → 5 intentos / 15 min | Ambigüedad sin métrica |
| — | HU-001 CA5 | Se ignora `role` en el registro | Omisión Alta: escalada de privilegios (EC-01-09) |
| HU-002 | HU-003 | "Bien visible" → badge + bloque antes del paso + contador en índice | Ambigüedad |
| HU-002 CA6 | HU-003 CA7 | "Carga rápido" → LCP ≤ 2,5 s | Ambigüedad sin métrica |
| — | HU-003 CA5, CA6 | 404 para borradores; contenido escapado | Omisiones Altas (EC-02-07, EC-02-08) |
| HU-003 | HU-004 | Fórmula `floor`, IDs estables, guardado por clic, 404 a terceros | HU estaba **Bloqueada** |
| — | HU-004 CA5, CA6 | Idempotencia e IDOR | Omisiones Altas (EC-03-04, EC-03-08/09/10) |
| HU-004 | HU-005 | Rangos de dificultad/rareza, solo guías publicadas, estados vacíos | Omisiones Altas |
| HU-005 | HU-006 | Matriz de permisos rol × operación con códigos HTTP | HU estaba **Bloqueada** |
| — | HU-006 CA2, CA5 | Editor no publica ni cambia su rol vía API | Omisiones Altas (EC-05-01, EC-05-04) |
| HU-006 | HU-007 | Tildes, longitud 2–100, agrupación, escape | Ambigüedad "la búsqueda es segura" |

## 4. Preguntas abiertas

| # | Pregunta | Impacto |
|---|---|---|
| PA-01 | ¿Se necesita un "reiniciar progreso" por guía? | Bajo — fuera del MVP |
| PA-02 | ¿La caché del sitio puede servir una página despublicada unos segundos? | Medio — se validará en exploratorio |

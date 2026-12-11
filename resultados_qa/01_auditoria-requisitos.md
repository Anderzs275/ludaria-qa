# Fase 1 · Auditoría de Requisitos, Escenarios Alternativos y Edge Cases — LUDARIA

| Campo | Valor |
|---|---|
| Skill | `auditar-requisitos-edge-cases` |
| Entrada | `docs/HU-base-ludaria.md` v1.0 (HU-001 a HU-006) · `docs/requerimientos-ludaria.md` v1.0 |
| Fecha | 10 de diciembre de 2026 |
| Estado | **Quality Gate 1 — esperando respuestas del PO** |

## Resumen de la auditoría

| HU | Título | Madurez para QA | Ambigüedades | Omisiones (Alta) | Edge cases |
|---|---|---|:-:|:-:|:-:|
| HU-001 | Registro e inicio de sesión | Requiere aclaraciones | 5 | 4 | 12 |
| HU-002 | Guía del 100% con perdibles | Requiere aclaraciones | 3 | 2 | 9 |
| HU-003 | Marcar mi progreso | **Bloqueado** | 4 | 4 | 12 |
| HU-004 | Ficha de juego | Requiere aclaraciones | 3 | 2 | 8 |
| HU-005 | Panel editorial y publicación | **Bloqueado** | 3 | 4 | 10 |
| HU-006 | Búsqueda | Requiere aclaraciones | 3 | 2 | 10 |
| **Total** | | | **21** | **18** | **61** |

**Hallazgos transversales (aplican a todas las HU):**

1. **Códigos de respuesta sin definir.** Ninguna HU dice qué devuelve la API cuando falta sesión, falta permiso o el recurso no existe/no es visible. Sin esto no se pueden escribir resultados esperados de casos API.
2. **Borradores y API.** Payload expone una API REST automática (`/api/<colección>`). Ninguna HU menciona que la API también debe ocultar borradores (RF-007.02 sí lo dice): riesgo **Alto** de que la web los oculte pero la API los entregue.
3. **Palabras sin métrica:** "segura", "varios", "un rato", "rápido", "bien visible", "la búsqueda es segura". Fallan el criterio **T (Testable)** de INVEST.
4. **Requerimientos fuente también ambiguos:** RF-001.04 ("varios intentos"), RNF-004 (sin tiempo de inactividad), RNF-006/007 ("tiempo razonable", "rápido"). Se deben corregir junto con las HU.

---

# HU-001 · Registro e inicio de sesión

## 1. Diagnóstico de Calidad del Requisito
- **Nivel de madurez para QA:** Requiere aclaraciones
- **INVEST:** falla **S (Small)** — junta registro, login, bloqueo y logout (4 flujos); falla **T (Testable)** en CA2 y CA5.
- **Ambigüedades detectadas:**
  - *"La contraseña tiene que ser segura"* -> Falta longitud mínima/máxima y composición (mayúsculas, números, símbolos).
  - *"Después de varios intentos fallidos"* -> Falta el número exacto de intentos y si se cuentan por cuenta, por IP o ambos.
  - *"la cuenta se bloquea un rato"* -> Falta la duración del bloqueo y si se desbloquea sola.
  - *"entra a su perfil"* -> ¿Redirige siempre al perfil o vuelve a la página donde estaba (p. ej., la guía que quería marcar)?
  - *"sale un mensaje de error"* -> Falta el texto. RNF-005 exige que no revele si el correo existe, pero CA3 ("si el correo ya existe, sale un error") lo contradice en el registro.
- **Omisiones y flujos huérfanos:**
  - **[Alta]** No se define formato ni unicidad del **nombre de usuario** (longitud, caracteres permitidos, mayúsculas/minúsculas, si es único).
  - **[Alta]** No se define si el correo es *case-insensitive* (`Ana@Mail.com` = `ana@mail.com`) ni si se recortan espacios.
  - **[Alta]** No se define que el registro **ignore cualquier campo `role`** enviado en el payload (RN-006). Riesgo de escalada de privilegios: registrarse como `admin` vía API.
  - **[Alta]** No se define duración de la sesión ni expiración por inactividad (RNF-004).
  - **[Media]** No se define si se requiere confirmar el correo antes de poder entrar.
  - **[Media]** No se define qué pasa con un usuario bloqueado que intenta entrar con la contraseña correcta durante el bloqueo.
  - **[Baja]** No se define si se registran los inicios de sesión (auditoría).

## 2. Escenarios Alternativos Identificados
| ID | Escenario Alternativo | Disparador | Comportamiento Esperado / Por Definir |
|---|---|---|---|
| ALT-01-01 | Registro con correo ya existente | Correo duplicado | Por definir: ¿mensaje específico o genérico (RNF-005)? |
| ALT-01-02 | Login durante bloqueo con contraseña correcta | Cuenta bloqueada | Por definir: ¿se rechaza igual? ¿mensaje? |
| ALT-01-03 | Sesión expira mientras el lector marca pasos | Token vencido | Por definir: ¿401 y redirección al login, conservando la página? |
| ALT-01-04 | Usuario ya logueado entra a /login o /registro | Navegación directa | Por definir: ¿redirige al perfil? |
| ALT-01-05 | Logout en una pestaña con otra abierta | Dos pestañas | La segunda pestaña debe quedar sin sesión al siguiente request |

## 3. Matriz de Edge Cases
| ID | Categoría | Caso Límite Concreto | Datos / Condición de Prueba | Riesgo Potencial |
|---|---|---|---|---|
| EC-01-01 | Valores Límite | Contraseña en el mínimo − 1, mínimo y máximo + 1 | Longitudes según regla que defina el PO (p. ej. 7 / 8 / 129) | Contraseñas débiles aceptadas o válidas rechazadas — **Alta** |
| EC-01-02 | Valores Límite | Intentos fallidos justo antes, en y después del umbral | Umbral − 1, umbral, umbral + 1 | Bloqueo prematuro o fuerza bruta posible — **Alta** |
| EC-01-03 | Tiempo | Login 1 s antes y 1 s después de que termina el bloqueo | Fin de bloqueo ± 1 s | Bloqueo eterno o que no bloquea — **Media** |
| EC-01-04 | Tiempo | Token expira en el segundo exacto | Request en t = expiración | Acceso con token vencido — **Media** |
| EC-01-05 | Concurrencia | Dos registros simultáneos con el mismo correo | 2 POST `/api/users` en paralelo | Cuentas duplicadas — **Media** |
| EC-01-06 | Datos | Correo con mayúsculas y espacios | `"  Ana.Perez@Mail.COM "` | Duplicados o login imposible — **Alta** |
| EC-01-07 | Datos | Usuario con Unicode y emojis | `Señor_Ñandú`, `gamer🎮`, `O'Connor` | Errores de guardado o visualización — **Baja** |
| EC-01-08 | Datos | Campos vacíos o solo espacios | `username: "   "` | Cuentas sin nombre — **Media** |
| EC-01-09 | Seguridad | Escalada de rol en el registro | `POST /api/users {"role":"admin", ...}` | Lector obtiene acceso de administrador — **Alta** |
| EC-01-10 | Seguridad | Enumeración de cuentas | Comparar mensaje con correo existente vs inexistente | Revela qué correos están registrados — **Media** |
| EC-01-11 | Seguridad | Inyección en el login | `email: "' OR 1=1 --"` | Acceso no autorizado — **Alta** |
| EC-01-12 | Entorno | Cookies bloqueadas | Navegador sin cookies | Login que "funciona" pero no mantiene sesión — **Baja** |

## 4. Preguntas Clave para el Product Owner
1. ¿Contraseña: mínimo 8 y máximo 128 caracteres, con al menos una letra y un número?
2. ¿Bloqueo: 5 intentos fallidos seguidos → 15 minutos bloqueada, contados por cuenta?
3. ¿Nombre de usuario: 3 a 20 caracteres, letras, números y `_`, único sin distinguir mayúsculas?
4. ¿El correo se guarda en minúsculas y sin espacios?
5. ¿Mensaje de login fallido único y genérico ("Correo o contraseña incorrectos") también durante el bloqueo?
6. ¿Sesión: expira a las 2 horas sin actividad?
7. ¿Se exige confirmar el correo para entrar? (Recomendación QA: no, en el MVP.)

---

# HU-002 · Consultar una guía del 100% con alertas de perdibles

## 1. Diagnóstico de Calidad del Requisito
- **Nivel de madurez para QA:** Requiere aclaraciones
- **INVEST:** cumple **S**; falla **T** en CA4 y CA6.
- **Ambigüedades detectadas:**
  - *"una alerta bien visible"* -> Falta dónde (antes del contenido del paso según RN-005), con qué componente (badge "Perdible" + bloque rojo del diseño) y si se repite en el índice.
  - *"La guía carga rápido"* -> Falta métrica (p. ej., LCP ≤ 2,5 s) y condiciones (red, cantidad de pasos).
  - *"Se puede pasar al capítulo siguiente o al anterior"* -> Falta qué pasa en el primer y último capítulo.
- **Omisiones y flujos huérfanos:**
  - **[Alta]** No se define qué ve un visitante si la guía está en **borrador** o no existe (¿404?), ni si un editor la ve en modo vista previa.
  - **[Alta]** No se define qué pasa si el **juego asociado** está despublicado y la guía publicada.
  - **[Media]** No se define cómo se muestra una guía sin capítulos o un capítulo sin pasos.
  - **[Media]** No se define si la URL es por slug (`/guias/elden-ring-100`) ni qué pasa si el slug cambia (enlaces rotos, SEO).
  - **[Baja]** No se define el contador de perdibles "por capítulo" del índice cuando hay 0.

## 2. Escenarios Alternativos Identificados
| ID | Escenario Alternativo | Disparador | Comportamiento Esperado / Por Definir |
|---|---|---|---|
| ALT-02-01 | Guía en borrador accedida por URL | Visitante con el slug | Por definir: 404 sin revelar que existe |
| ALT-02-02 | Juego de la guía despublicado | Admin despublica el juego | Por definir: ¿se oculta la guía también? |
| ALT-02-03 | Guía modificada mientras el lector la lee | Editor publica cambios | Al recargar se ve la nueva versión; el progreso no se pierde (ver HU-003) |
| ALT-02-04 | Imagen de un paso no carga | Archivo eliminado | Se muestra el texto alternativo; el paso sigue legible |

## 3. Matriz de Edge Cases
| ID | Categoría | Caso Límite Concreto | Datos / Condición de Prueba | Riesgo Potencial |
|---|---|---|---|---|
| EC-02-01 | Valores Límite | Guía con 0 capítulos / capítulo con 0 pasos | Guía de prueba vacía | Página rota o división por cero en contadores — **Media** |
| EC-02-02 | Valores Límite | Primer y último capítulo | Botones anterior/siguiente | Navegación a capítulo inexistente — **Baja** |
| EC-02-03 | Valores Límite | Guía grande | 15 capítulos × 30 pasos (450) | Carga lenta — **Media** |
| EC-02-04 | Datos | Orden de pasos con números repetidos o saltados | `order: 1, 1, 3` | Pasos en orden incorrecto: el jugador pierde un perdible — **Alta** |
| EC-02-05 | Datos | Paso perdible sin texto de advertencia | `isMissable: true, missableWarning: ""` | Alerta vacía — **Media** |
| EC-02-06 | Datos | Títulos con Unicode y caracteres especiales | `Ñandú: "Señor de las Ruinas" & más` | Errores de renderizado — **Baja** |
| EC-02-07 | Seguridad | XSS almacenado en el cuerpo de un paso | `<img src=x onerror=alert(1)>` en descripción | Ejecución de scripts a todos los lectores — **Alta** |
| EC-02-08 | Seguridad | Acceso a borrador por API | `GET /api/guides?where[slug][equals]=<borrador>` | Fuga de contenido no publicado — **Alta** |
| EC-02-09 | Dispositivo | Guía en móvil (375 px) | Viewport móvil | Alerta de perdible tapada o fuera de pantalla — **Media** |

## 4. Preguntas Clave para el Product Owner
1. ¿Una guía en borrador o inexistente responde 404 al público, en web y API?
2. ¿Si el juego está despublicado, sus guías también se ocultan?
3. ¿La alerta de perdible va **antes** del contenido del paso, con badge "PERDIBLE" y bloque rojo, y además en el índice como contador?
4. ¿Meta de carga: LCP ≤ 2,5 s en escritorio para una guía de hasta 200 pasos?
5. ¿En el primer capítulo se oculta "anterior" y en el último "siguiente"?

---

# HU-003 · Marcar mi progreso en una guía

## 1. Diagnóstico de Calidad del Requisito
- **Nivel de madurez para QA:** **Bloqueado** (sin regla de cálculo exacta ni regla de propiedad en la API, no se pueden escribir resultados esperados)
- **INVEST:** falla **T** en CA2, CA4 y CA6.
- **Ambigüedades detectadas:**
  - *"el porcentaje de avance se actualiza"* -> Falta el redondeo (¿entero? ¿hacia abajo?) y si se actualiza al instante o al recargar.
  - *"Mi progreso se guarda"* -> Falta cuándo: ¿cada clic se guarda en el servidor o hay un botón "Guardar"?
  - *"Nadie más puede ver mi progreso"* -> Falta si incluye a Editores y Administradores, y qué responde la API si otro usuario lo pide.
  - *"me pide entrar"* -> Falta si vuelve a la guía después del login y si se marca el paso que intentó marcar.
- **Omisiones y flujos huérfanos:**
  - **[Alta]** No se define qué pasa con el progreso cuando el editor **agrega o elimina pasos** de una guía ya iniciada (el % puede cambiar o superar 100 %).
  - **[Alta]** No se define la regla de **redondeo**: 1 de 3 pasos = 33,33 %; 2 de 3 = 66,67 %; ¿se muestra 99 % o 100 % al faltar un paso en una guía de 200?
  - **[Alta]** No se define la protección contra **IDOR**: `PATCH /api/progress/<id de otro usuario>`.
  - **[Alta]** No se define cómo se identifica un paso de forma estable (si se identifica por posición, reordenar pasos corrompe el progreso).
  - **[Media]** No se define si se puede "reiniciar" el progreso de una guía.
  - **[Media]** No se define qué pasa si falla el guardado (sin red): ¿la casilla vuelve a su estado y se avisa?

## 2. Escenarios Alternativos Identificados
| ID | Escenario Alternativo | Disparador | Comportamiento Esperado / Por Definir |
|---|---|---|---|
| ALT-03-01 | Visitante intenta marcar un paso | Sin sesión | Por definir: ¿redirige a login y al volver marca el paso? |
| ALT-03-02 | Falla el guardado | Red caída o 5xx | Por definir: revertir la casilla y mostrar error |
| ALT-03-03 | El editor elimina un paso ya marcado | Guía editada | Por definir: ¿el paso sale del cálculo? |
| ALT-03-04 | El editor agrega pasos a una guía al 100 % | Guía editada | Por definir: el % baja (p. ej., a 95 %) |
| ALT-03-05 | Sesión expira al marcar | Token vencido | 401; la casilla no queda marcada en falso |
| ALT-03-06 | La guía se despublica con progreso existente | Admin despublica | RN-007: el progreso se conserva |

## 3. Matriz de Edge Cases
| ID | Categoría | Caso Límite Concreto | Datos / Condición de Prueba | Riesgo Potencial |
|---|---|---|---|---|
| EC-03-01 | Valores Límite | 0 pasos marcados / todos / todos − 1 | Guía de 3 pasos: 0, 2, 3 marcados | % incorrecto en extremos — **Alta** |
| EC-03-02 | Valores Límite | Redondeo con decimales periódicos | 1/3, 2/3, 199/200 | Mostrar 100 % sin estar completa — **Alta** |
| EC-03-03 | Valores Límite | Guía con 0 pasos | 0/0 | División por cero (`NaN %`) — **Media** |
| EC-03-04 | Concurrencia | Doble clic rápido en la misma casilla | 2 requests en < 200 ms | Paso duplicado o estado invertido (RNF-011) — **Alta** |
| EC-03-05 | Concurrencia | Misma cuenta en dos pestañas marcando pasos distintos | Pestaña A marca paso 1, B marca paso 2 | La última escritura borra a la otra — **Alta** |
| EC-03-06 | Datos | ID de paso inexistente o de otra guía | `completedSteps: ["id-falso"]` | Progreso > 100 % o datos basura — **Alta** |
| EC-03-07 | Datos | Lista con el mismo paso repetido | `completedSteps: ["a","a","a"]` | % inflado — **Alta** |
| EC-03-08 | Seguridad | IDOR: leer progreso ajeno | `GET /api/progress/<id ajeno>` con sesión de lector | Fuga de datos de otro usuario — **Alta** |
| EC-03-09 | Seguridad | IDOR: modificar progreso ajeno | `PATCH /api/progress/<id ajeno>` | Alteración de datos de otro usuario — **Alta** |
| EC-03-10 | Seguridad | Crear progreso a nombre de otro | `POST /api/progress {"user":"<id ajeno>"}` | Suplantación — **Alta** |
| EC-03-11 | Red | Pérdida de conexión al marcar | Modo offline en DevTools | Casilla marcada que no se guardó — **Media** |
| EC-03-12 | Tiempo | Volver al día siguiente | Cerrar sesión y entrar 24 h después | Progreso perdido — **Media** |

## 4. Preguntas Clave para el Product Owner
1. ¿El % se calcula como `floor(completados / total × 100)` (redondeo hacia abajo), para que solo muestre 100 % cuando todo está hecho?
2. ¿Cada clic guarda al instante en el servidor (sin botón "Guardar")?
3. ¿Los pasos tienen un ID estable que no cambia al reordenarlos, y el progreso guarda esos IDs?
4. ¿Si se elimina un paso, sale del cálculo; si se agregan pasos, el % se recalcula?
5. ¿El progreso es privado incluso para Editores; el Administrador puede verlo solo desde el panel?
6. ¿La API responde **404** al pedir el progreso de otro usuario (no 403, para no revelar que existe)?
7. ¿Tras iniciar sesión desde "marcar paso", el lector vuelve a la misma guía (sin marcar el paso automáticamente)?

---

# HU-004 · Ficha de juego con trofeos y guías

## 1. Diagnóstico de Calidad del Requisito
- **Nivel de madurez para QA:** Requiere aclaraciones
- **INVEST:** cumple **S**; falla **T** en CA4.
- **Ambigüedades detectadas:**
  - *"Si el juego no existe, sale un error"* -> Falta qué error (página 404 con diseño propio) y si incluye juegos en borrador.
  - *"su rareza"* -> Falta si es un % (12,4 %) o una categoría (Muy raro / Raro / Común), y quién la carga (manual por el editor en el MVP; no hay sincronización con PSN/Steam).
  - *"Aparecen las guías de ese juego"* -> Falta si solo las publicadas y en qué orden.
- **Omisiones y flujos huérfanos:**
  - **[Alta]** Solo deben listarse guías **publicadas**; no se dice.
  - **[Alta]** Validaciones de datos no definidas: dificultad (¿0–10?), horas al 100 % (> 0), fecha de lanzamiento futura (juegos por salir).
  - **[Media]** No se define qué se muestra si el juego no tiene trofeos ni guías (estado vacío).
  - **[Baja]** "Seguir juego" (RF-003.05, P2) aparece en el diseño pero está fuera de la HU.

## 2. Escenarios Alternativos Identificados
| ID | Escenario Alternativo | Disparador | Comportamiento Esperado / Por Definir |
|---|---|---|---|
| ALT-04-01 | Juego sin guías | Juego recién creado | Estado vacío: "Aún no hay guías" |
| ALT-04-02 | Juego en borrador por URL | Visitante con el slug | 404 |
| ALT-04-03 | Juego no lanzado | Fecha futura | Por definir: ¿se muestra "Próximamente"? |

## 3. Matriz de Edge Cases
| ID | Categoría | Caso Límite Concreto | Datos / Condición de Prueba | Riesgo Potencial |
|---|---|---|---|---|
| EC-04-01 | Valores Límite | Dificultad fuera de rango | −1, 0, 10, 10.1, 11 | Datos inválidos publicados — **Media** |
| EC-04-02 | Valores Límite | Rareza en los extremos | 0 %, 0,1 %, 100 %, 100,1 % | Porcentajes imposibles — **Media** |
| EC-04-03 | Valores Límite | Horas al 100 % = 0 o negativas | 0, −5 | Ficha incoherente — **Baja** |
| EC-04-04 | Tiempo | Fecha de lanzamiento 29/02 y zona horaria | `2028-02-29`, guardado en UTC | Fecha mostrada un día antes — **Media** |
| EC-04-05 | Datos | Slug con tildes y ñ | Título "Ñandú: Edición Año" | URL rota — **Media** |
| EC-04-06 | Datos | Slug inexistente o con caracteres raros | `/juegos/%27%20OR%201=1` | Error 500 en vez de 404 — **Media** |
| EC-04-07 | Seguridad | Guía en borrador listada en la ficha | Juego publicado + guía borrador | Fuga de borrador — **Alta** |
| EC-04-08 | Datos | Juego sin portada | `cover: null` | Imagen rota — **Baja** |

## 4. Preguntas Clave para el Product Owner
1. ¿La rareza se guarda como % con un decimal (0,0–100,0) cargado a mano por el editor?
2. ¿La dificultad es un número de 0 a 10 con un decimal?
3. ¿Un juego en borrador o inexistente muestra una página 404 propia?
4. ¿La ficha lista solo guías publicadas, de la más reciente a la más antigua?
5. ¿"Seguir juego" queda fuera del MVP?

---

# HU-005 · Crear y publicar contenido desde el panel editorial

## 1. Diagnóstico de Calidad del Requisito
- **Nivel de madurez para QA:** **Bloqueado** (es la HU de mayor riesgo de seguridad y no define qué responde la API a cada rol)
- **INVEST:** falla **S** — cubre 3 colecciones × 4 operaciones × 3 roles; falla **T** en CA4 y CA6.
- **Ambigüedades detectadas:**
  - *"los lectores no"* -> Falta qué ven: ¿pantalla de "sin acceso" o redirección?
  - *"no se ve en la web"* -> Falta "ni en la API ni en la búsqueda" (RF-007.02).
  - *"Queda registrado quién hizo el último cambio"* -> Falta dónde se ve y si incluye la fecha.
- **Omisiones y flujos huérfanos:**
  - **[Alta]** No se define si el Editor puede **editar contenido ya publicado** (y si su edición se publica sola o queda como borrador pendiente).
  - **[Alta]** No se define si el Editor puede **eliminar**. RF-002.03 dice que solo el Administrador.
  - **[Alta]** No se define la validación del control de acceso en la **API**: un Editor que envía `PATCH /api/guides/<id> {"_status":"published"}` debe recibir 403.
  - **[Alta]** No se define el formato del **slug** (generación automática, minúsculas, sin tildes) ni el mensaje al duplicarlo.
  - **[Media]** No se define si se puede eliminar un juego que tiene guías asociadas.
  - **[Media]** No se define qué pasa al despublicar: ¿la URL responde 404 de inmediato?
  - **[Baja]** No se define si se puede programar una publicación (fecha futura). Recomendación: fuera del MVP.

## 2. Escenarios Alternativos Identificados
| ID | Escenario Alternativo | Disparador | Comportamiento Esperado / Por Definir |
|---|---|---|---|
| ALT-05-01 | Lector entra a `/admin` | Lector con sesión | Por definir: pantalla sin acceso / 403 |
| ALT-05-02 | Editor intenta publicar por API | Editor con token | 403 y el contenido sigue en borrador |
| ALT-05-03 | Dos editores editan la misma guía a la vez | Edición concurrente | Por definir: ¿gana el último? ¿aviso de conflicto? |
| ALT-05-04 | Se elimina un juego con guías | Admin elimina | Por definir: ¿se impide? |
| ALT-05-05 | Admin despublica una guía con lectores en progreso | Despublicar | RN-007: se oculta, el progreso se conserva |
| ALT-05-06 | Sesión expira con cambios sin guardar | Token vencido | Por definir: aviso antes de perder cambios |

## 3. Matriz de Edge Cases
| ID | Categoría | Caso Límite Concreto | Datos / Condición de Prueba | Riesgo Potencial |
|---|---|---|---|---|
| EC-05-01 | Seguridad | Editor publica vía API | `PATCH /api/guides/:id {"_status":"published"}` con token de Editor | Publicación no autorizada — **Alta** |
| EC-05-02 | Seguridad | Lector crea contenido vía API | `POST /api/news` con token de Lector | Contenido falso publicado — **Alta** |
| EC-05-03 | Seguridad | Visitante lee borradores vía API | `GET /api/guides?draft=true` sin sesión | Fuga de borradores — **Alta** |
| EC-05-04 | Seguridad | Editor se cambia el rol | `PATCH /api/users/<propio id> {"role":"admin"}` | Escalada de privilegios — **Alta** |
| EC-05-05 | Seguridad | Editor elimina contenido vía API | `DELETE /api/games/:id` con token de Editor | Pérdida de contenido — **Alta** |
| EC-05-06 | Datos | Slug duplicado con distinta capitalización | `elden-ring` vs `Elden-Ring` | URLs ambiguas — **Media** |
| EC-05-07 | Datos | Título con solo espacios o vacío | `"   "` | Contenido sin título publicado — **Media** |
| EC-05-08 | Datos | Título muy largo | 300 caracteres | Rompe el diseño — **Baja** |
| EC-05-09 | Concurrencia | Dos editores guardan la misma guía | 2 PATCH en paralelo | Se pierde el trabajo de uno — **Media** |
| EC-05-10 | Tiempo | Despublicar y acceder 1 s después | URL pública tras despublicar | Contenido aún visible por caché — **Media** |

## 4. Preguntas Clave para el Product Owner
1. ¿El Editor puede crear y editar todo, pero nunca publicar, despublicar ni eliminar (ni en el panel ni en la API → 403)?
2. ¿Si el Editor edita algo publicado, sus cambios quedan como borrador hasta que el Administrador los publique (versiones de Payload)?
3. ¿Un Lector que entra a `/admin` ve "No tienes acceso" y la API le responde 403?
4. ¿El slug se genera solo desde el título (minúsculas, sin tildes, guiones), es editable y único sin distinguir mayúsculas?
5. ¿No se puede eliminar un juego que tiene guías (primero hay que reasignarlas o eliminarlas)?
6. ¿Edición concurrente: gana el último guardado en el MVP? (Recomendación QA: aceptar y documentar como riesgo residual.)
7. ¿La publicación programada queda fuera del MVP?

---

# HU-006 · Buscar juegos, guías y noticias

## 1. Diagnóstico de Calidad del Requisito
- **Nivel de madurez para QA:** Requiere aclaraciones
- **INVEST:** cumple **S**; falla **T** en CA5.
- **Ambigüedades detectadas:**
  - *"La búsqueda es segura"* -> Falta qué amenazas: XSS reflejado al mostrar el término, inyección en la consulta, abuso (muchas peticiones).
  - *"Los resultados incluyen juegos, guías y noticias"* -> Falta en qué campos se busca (¿solo título? ¿resumen? ¿cuerpo?), el orden y el límite de resultados.
  - *"se muestra un mensaje"* -> Falta el texto del estado vacío.
- **Omisiones y flujos huérfanos:**
  - **[Alta]** No se define si la búsqueda ignora **tildes y mayúsculas** ("pokemon" debe encontrar "Pokémon"). Para un portal en español es crítico.
  - **[Alta]** No se define longitud mínima y máxima del término (¿se busca con 1 letra? ¿con 500?).
  - **[Media]** No se define paginación de resultados.
  - **[Baja]** No se define si el término queda en la URL (`/buscar?q=elden`) para compartir.

## 2. Escenarios Alternativos Identificados
| ID | Escenario Alternativo | Disparador | Comportamiento Esperado / Por Definir |
|---|---|---|---|
| ALT-06-01 | Búsqueda vacía | Enter sin texto | Por definir: no busca / muestra aviso |
| ALT-06-02 | Sin resultados | Término inexistente | Estado vacío con texto definido |
| ALT-06-03 | Coincidencia con un borrador | Término = título de borrador | No aparece |
| ALT-06-04 | Búsqueda falla (5xx) | Error del servidor | Mensaje de error, no página en blanco |

## 3. Matriz de Edge Cases
| ID | Categoría | Caso Límite Concreto | Datos / Condición de Prueba | Riesgo Potencial |
|---|---|---|---|---|
| EC-06-01 | Valores Límite | Longitud del término | 0, 1, 2, mínimo, máximo, máximo + 1 caracteres | Consultas costosas o errores — **Media** |
| EC-06-02 | Datos | Tildes y mayúsculas | `pokemon`, `POKÉMON`, `Pokémon` | No encuentra lo que existe — **Alta** |
| EC-06-03 | Datos | Espacios al inicio/final y múltiples | `"  elden   ring "` | Sin resultados — **Media** |
| EC-06-04 | Datos | Caracteres especiales | `007`, `NieR:Automata`, `%`, `_` | Comodines SQL que devuelven todo — **Media** |
| EC-06-05 | Datos | Emojis y Unicode | `🎮`, `日本` | Error 500 — **Baja** |
| EC-06-06 | Seguridad | XSS reflejado | `q=<script>alert(1)</script>` | Ejecución de scripts — **Alta** |
| EC-06-07 | Seguridad | Inyección SQL | `q=' OR 1=1 --` | Fuga de datos / borradores — **Alta** |
| EC-06-08 | Seguridad | Borrador en resultados | Título de borrador como término | Fuga de borradores — **Alta** |
| EC-06-09 | Concurrencia | Escritura rápida (búsqueda en vivo) | 10 teclas en 1 s | Resultados desordenados (respuesta vieja llega después) — **Baja** |
| EC-06-10 | Entorno | Búsqueda desde móvil | Viewport 375 px | Barra de búsqueda oculta — **Baja** |

## 4. Preguntas Clave para el Product Owner
1. ¿Se busca en título y resumen, ignorando tildes y mayúsculas?
2. ¿Término de 2 a 100 caracteres; con menos de 2 no se busca?
3. ¿Resultados agrupados por tipo (Juegos, Guías, Noticias), máximo 20 por tipo?
4. ¿Texto del estado vacío: "No encontramos resultados para «término»"?
5. ¿La búsqueda es por página de resultados (`/buscar?q=`) y no en vivo mientras se escribe? (Recomendación QA para el MVP.)

---

# Propuesta transversal para el PO (aplica a todas las HU)

| # | Tema | Propuesta QA (a confirmar) |
|---|---|---|
| T-1 | Sin sesión en endpoint protegido | **401** |
| T-2 | Con sesión pero sin permiso | **403** |
| T-3 | Recurso inexistente, en borrador (para el público) o ajeno (progreso) | **404** |
| T-4 | Datos inválidos | **400** con mensaje por campo |
| T-5 | Borradores | Ocultos en web, búsqueda y API pública |
| T-6 | Texto | Se recortan espacios; solo espacios = vacío |
| T-7 | Rendimiento | Páginas públicas LCP ≤ 2,5 s; API ≤ 500 ms (p95) con datos de ejemplo |

---

> **QUALITY GATE 1 ACTIVADO — Esperando confirmación:**
> He completado la **Fase 1 (`auditar-requisitos-edge-cases`)**. Por favor, responde las preguntas anteriores, corrige o completa la Historia de Usuario, o indícame si deseas continuar asumiendo supuestos explícitos (`[SUPUESTO]`).
> *(Opcional: indícame también si cuentas con una restricción de horas de QA para el cálculo de la Fase 3).*

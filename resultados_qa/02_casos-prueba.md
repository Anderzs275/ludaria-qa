# Fase 2 · Criterios de Aceptación y Casos de Prueba — LUDARIA

| Campo | Valor |
|---|---|
| Skill | `hu-a-criterios-casos` |
| Entrada | `resultados_qa/HU-refinadas.md` v2.0 + edge cases de `01_auditoria-requisitos.md` |
| Fecha | 10 de diciembre de 2026 |
| Exportable | `resultados_qa/02_casos-prueba.csv` (Jira Xray / TestRail) |

## 1. Resumen y Supuestos

- **HU analizadas:** HU-001 Registro · HU-002 Sesión y bloqueo · HU-003 Guía con perdibles · HU-004 Progreso · HU-005 Ficha de juego · HU-006 Panel editorial · HU-007 Búsqueda.
- **Datos de prueba (semilla del ambiente QA):**

| Usuario | Rol | Contraseña |
|---|---|---|
| lector.ana@ludaria.test | Lector | `Ana2026pass` |
| lector.diego@ludaria.test | Lector | `Diego2026pass` |
| editor.bruno@ludaria.test | Editor | `Bruno2026pass` |
| admin.carla@ludaria.test | Administrador | `Carla2026pass` |

| Contenido | Estado | Uso |
|---|---|---|
| Juego `elden-ring-shadow-of-the-erdtree` (3 trofeos) | Publicado | Ficha, guía principal |
| Juego `hollow-knight-silksong` | Borrador | 404 y guía huérfana |
| Guía `elden-ring-shadow-erdtree-100` (3 capítulos, 1 perdible) | Publicada | Guía principal |
| Guía `black-myth-wukong-100` | Borrador | Fuga de borradores |
| Guía `elden-ring-jefes-borrador` | Borrador | Ficha sin borradores |
| Guía `hollow-knight-silksong-100` | Publicada (juego en borrador) | RN-5 de HU-003 |
| Guía `guia-prueba-3-pasos` / `guia-prueba-200-pasos` / `guia-vacia` | Publicadas | Cálculo de progreso |
| Guía "Pokémon Leyendas Z-A: guía del 100%" | Publicada | Búsqueda con tildes |

- **Supuestos aplicados:**
  - `[SUPUESTO]` Endpoints REST estándar de Payload CMS 3: `/api/users`, `/api/users/login`, `/api/users/logout`, `/api/users/me`, `/api/games`, `/api/guides`, `/api/news`, `/api/progress`.
  - `[SUPUESTO]` Payload puede responder **403** genérico ("You are not allowed to perform this action") en lugar de 404 en algunos casos de acceso denegado; se registrará como hallazgo si contradice RT-03.
  - `[SUPUESTO]` El bloqueo de cuenta usa `maxLoginAttempts: 5` y `lockTime: 15 min` de Payload; el bloqueo puede responder 401 o 423.

## 2. Criterios de Aceptación (BDD / Gherkin)

```gherkin
Característica: HU-001 Registro de cuenta de lector

  Escenario: AC-01 - Registro exitoso con rol lector
    Dado que no existe una cuenta con el correo "ana.perez@ludaria.test"
    Cuando el visitante se registra con usuario "ana_perez" y contraseña "Ana2026pass"
    Entonces el sistema responde HTTP 201
    Y la cuenta tiene el rol "lector"

  Esquema del escenario: AC-02 - Validación de contraseña
    Cuando el visitante se registra con la contraseña "<password>"
    Entonces el sistema responde "<resultado>"

    Ejemplos:
      | password          | resultado                    |
      | Abc1234           | HTTP 400 (7 caracteres)      |
      | Abc12345          | HTTP 201 (8 caracteres)      |
      | abcdefgh          | HTTP 400 (sin número)        |
      | 12345678          | HTTP 400 (sin letra)         |

  Escenario: AC-05 - El registro público nunca crea administradores
    Cuando el visitante envía el registro con "role":"admin"
    Entonces la cuenta creada tiene el rol "lector"
```

```gherkin
Característica: HU-002 Inicio y cierre de sesión con bloqueo

  Escenario: AC-01 - Login correcto
    Dado que existe "lector.ana@ludaria.test" con contraseña "Ana2026pass"
    Cuando inicia sesión con esas credenciales
    Entonces el sistema responde HTTP 200 y entrega una sesión

  Esquema del escenario: AC-03 - Bloqueo por intentos fallidos
    Dado que "lector.diego@ludaria.test" tiene <fallos> intentos fallidos seguidos
    Cuando inicia sesión con la contraseña correcta
    Entonces el resultado es "<resultado>"

    Ejemplos:
      | fallos | resultado          |
      | 4      | Inicia sesión      |
      | 5      | Cuenta bloqueada   |

  Escenario: AC-05 - Cerrar sesión invalida la sesión
    Dado que Ana tiene sesión iniciada
    Cuando cierra sesión
    Entonces una petición protegida con su cookie responde HTTP 401
```

```gherkin
Característica: HU-003 Guía del 100% con alertas de perdibles

  Escenario: AC-03 - Alerta de perdible antes del contenido
    Dado que el paso "El encuentro con Freyja y Ansbach" es perdible
    Cuando el jugador abre la guía "elden-ring-shadow-erdtree-100"
    Entonces ve el badge "PERDIBLE" y la alerta antes de la descripción del paso
    Y el índice del capítulo 2 muestra "1 perdible"

  Esquema del escenario: AC-05 - Contenido no visible para el público
    Cuando un visitante abre "/guias/<slug>"
    Entonces el sistema responde "<resultado>"

    Ejemplos:
      | slug                           | resultado |
      | elden-ring-shadow-erdtree-100  | HTTP 200  |
      | black-myth-wukong-100          | HTTP 404  |
      | hollow-knight-silksong-100     | HTTP 404  |
```

```gherkin
Característica: HU-004 Progreso del lector

  Esquema del escenario: AC-03 - Cálculo del porcentaje
    Dado que Ana completó <hechos> de <total> pasos
    Entonces la guía muestra "<porcentaje>"

    Ejemplos:
      | hechos | total | porcentaje |
      | 0      | 3     | 0 %        |
      | 1      | 3     | 33 %       |
      | 2      | 3     | 66 %       |
      | 3      | 3     | 100 %      |
      | 199    | 200   | 99 %       |
      | 0      | 0     | 0 %        |

  Escenario: AC-06 - El progreso ajeno no es accesible
    Dado que Ana tiene sesión iniciada
    Cuando pide GET /api/progress/{id del progreso de Diego}
    Entonces el sistema responde HTTP 404
```

```gherkin
Característica: HU-005 Ficha de juego

  Esquema del escenario: AC-04 - Rangos de datos del juego
    Dado que la administradora edita el juego
    Cuando guarda "<campo>" con "<valor>"
    Entonces el sistema responde "<resultado>"

    Ejemplos:
      | campo      | valor | resultado |
      | difficulty | 10.0  | HTTP 200  |
      | difficulty | 10.1  | HTTP 400  |
      | rarity     | 100.1 | HTTP 400  |
      | hoursTo100 | 0     | HTTP 400  |
```

```gherkin
Característica: HU-006 Publicación según el rol

  Esquema del escenario: AC-02 - Matriz de permisos de publicación
    Dado que "<usuario>" tiene sesión iniciada
    Cuando envía PATCH /api/guides/{id} con "_status":"published"
    Entonces el sistema responde "<resultado>"

    Ejemplos:
      | usuario                    | resultado |
      | (sin sesión)               | HTTP 401  |
      | lector.ana@ludaria.test    | HTTP 403  |
      | editor.bruno@ludaria.test  | HTTP 403  |
      | admin.carla@ludaria.test   | HTTP 200  |
```

```gherkin
Característica: HU-007 Búsqueda

  Esquema del escenario: AC-01 - Búsqueda insensible a tildes y mayúsculas
    Cuando un visitante busca "<termino>"
    Entonces aparece la guía "Pokémon Leyendas Z-A: guía del 100%"

    Ejemplos:
      | termino |
      | pokemon |
      | POKÉMON |
      | Pokémon |

  Escenario: AC-04 - El término se muestra sin ejecutarse
    Cuando un visitante abre "/buscar?q=<script>alert(1)</script>"
    Entonces el término se muestra como texto
    Y no se ejecuta ningún script
```

## 3. Matriz de Casos de Prueba Funcionales

| HU | Casos |
|---|:-:|
| HU-001 | 8 |
| HU-002 | 6 |
| HU-003 | 6 |
| HU-004 | 8 |
| HU-005 | 4 |
| HU-006 | 7 |
| HU-007 | 6 |
| **Total** | **45** |

**Por tipo:** Positivo 12, Límite 10, Negativo 23  
**Por técnica:** EP 21, BVA 9, Tabla de Decisión 8, Flujo E2E 7

| ID | Trazabilidad | Título | Tipo | Técnica | Precondiciones | Pasos | Datos de Entrada | Resultado Esperado |
|---|---|---|---|---|---|---|---|---|
| TC-001 | HU-001 / CA1 | Registrar una cuenta de lector con datos válidos | Positivo | EP | No existe el correo ana.perez@ludaria.test | 1. POST /api/users con los datos. 2. GET /api/users/me con la sesión devuelta. | username: ana_perez · email: ana.perez@ludaria.test · password: Ana2026pass | HTTP 201; role = "lector"; /me devuelve el usuario (sesión iniciada) |
| TC-002 | HU-001 / CA2 | Validar el límite inferior de longitud de contraseña | Límite | BVA | Correos nuevos sin registrar | 1. POST /api/users con contraseña de 7 caracteres. 2. Repetir con 8 caracteres. | 7: Abc1234 · 8: Abc12345 | 7 → HTTP 400 en campo password; 8 → HTTP 201 |
| TC-003 | HU-001 / CA2 | Validar el límite superior de longitud de contraseña | Límite | BVA | Correos nuevos sin registrar | 1. POST /api/users con 128 caracteres. 2. Repetir con 129. | 'a'×127+'1' (128) · 'a'×128+'1' (129) | 128 → HTTP 201; 129 → HTTP 400 |
| TC-004 | HU-001 / CA2 | Rechazar contraseña sin número o sin letra | Negativo | EP | Correo nuevo | 1. POST /api/users con password solo letras. 2. Repetir con solo números. | abcdefgh · 12345678 | HTTP 400 "La contraseña debe tener al menos una letra y un número" |
| TC-005 | HU-001 / CA3 | Rechazar correo duplicado con distinta capitalización | Negativo | EP | Existe ana.perez@ludaria.test | 1. POST /api/users con el correo en mayúsculas. | email: ANA.PEREZ@LUDARIA.TEST · username: ana_dos | HTTP 400 "Este correo ya está en uso" |
| TC-006 | HU-001 / CA4 | Normalizar el correo a minúsculas y sin espacios | Positivo | EP | Correo nuevo | 1. POST /api/users. 2. Consultar el usuario creado. | email: "  Luis.Gomez@Ludaria.TEST " | HTTP 201; email guardado = luis.gomez@ludaria.test |
| TC-007 | HU-001 / CA5 | Ignorar el campo role enviado en el registro público | Negativo | Tabla de Decisión | Sin sesión | 1. POST /api/users incluyendo role admin. 2. Consultar el rol del usuario creado. | {"username":"hacker_x","email":"hacker@ludaria.test","password":"Hack2026pass","role":"admin"} | HTTP 201 con role = "lector" (o HTTP 400); nunca admin |
| TC-008 | HU-001 / RN-1 | Validar la longitud del nombre de usuario | Límite | BVA | Correos nuevos | 1. POST /api/users con usernames de 2, 3, 20 y 21 caracteres. | ab · abc · a×20 · a×21 | 2 y 21 → HTTP 400; 3 y 20 → HTTP 201 |
| TC-009 | HU-002 / CA1 | Iniciar sesión con credenciales correctas | Positivo | EP | Existe lector.ana@ludaria.test / Ana2026pass | 1. POST /api/users/login. 2. GET /api/users/me. | email: lector.ana@ludaria.test · password: Ana2026pass | HTTP 200 con token; /me devuelve a Ana |
| TC-010 | HU-002 / CA2 | Mostrar el mismo mensaje con correo inexistente o contraseña errónea | Negativo | EP | Existe lector.ana@ludaria.test | 1. Login con contraseña errónea. 2. Login con correo inexistente. 3. Comparar respuestas. | Ana2026mala · noexiste@ludaria.test | Ambos HTTP 401 con mensaje idéntico "Correo o contraseña incorrectos" |
| TC-011 | HU-002 / CA3 | Bloquear la cuenta al quinto intento fallido | Límite | BVA | Cuenta lector.diego@ludaria.test sin intentos fallidos | 1. 4 logins con contraseña errónea. 2. Login correcto (debe entrar). 3. 5 logins erróneos. 4. Login correcto. | Diego2026pass / Diego2026mala | Tras 4 fallos entra; tras 5 fallos la cuenta queda bloqueada |
| TC-012 | HU-002 / CA4 | Rechazar la contraseña correcta durante el bloqueo | Negativo | Tabla de Decisión | Cuenta bloqueada (TC-011) | 1. Login con contraseña correcta antes de 15 min. | lector.diego@ludaria.test / Diego2026pass | HTTP 401 (o 423) con mensaje genérico; no entra |
| TC-013 | HU-002 / CA5 | Invalidar la sesión al cerrar sesión | Positivo | Flujo E2E | Sesión iniciada como Ana | 1. POST /api/users/logout. 2. GET /api/users/me con la misma cookie. 3. PATCH a su progreso. | Cookie payload-token de Ana | /me sin usuario; PATCH → HTTP 401 |
| TC-014 | HU-002 / CA6 | Impedir inyección SQL en el login | Negativo | EP | Sin sesión | 1. POST /api/users/login con payload de inyección. | email: "' OR 1=1 --" · password: "' OR '1'='1" | HTTP 400/401; sin token; sin error 500 |
| TC-015 | HU-003 / CA1, CA2 | Mostrar la guía publicada con índice y pasos ordenados | Positivo | Flujo E2E | Guía elden-ring-shadow-erdtree-100 publicada, 3 capítulos | 1. Abrir /guias/elden-ring-shadow-erdtree-100. 2. Revisar índice y orden de pasos. | Slug: elden-ring-shadow-erdtree-100 | Título, juego, fecha, resumen; índice con nº de pasos; pasos en orden ascendente |
| TC-016 | HU-003 / CA3 | Mostrar la alerta de perdible antes del contenido del paso | Positivo | EP | Capítulo 2 con 1 paso perdible | 1. Abrir la guía. 2. Ubicar el paso perdible. 3. Revisar el índice. | Paso "El encuentro con Freyja y Ansbach" (isMissable) | Badge PERDIBLE y bloque de alerta antes de la descripción; índice muestra "1 perdible" |
| TC-017 | HU-003 / CA4 | Respetar los extremos de la navegación entre capítulos | Límite | BVA | Guía con 3 capítulos | 1. Ir al capítulo 1. 2. Ir al capítulo 3. | Capítulos 1 y 3 | Cap. 1 sin botón anterior; cap. 3 sin botón siguiente |
| TC-018 | HU-003 / CA5 | Ocultar una guía en borrador en web y API | Negativo | Tabla de Decisión | Guía black-myth-wukong-100 en borrador | 1. Abrir /guias/black-myth-wukong-100 sin sesión. 2. GET /api/guides?where[slug][equals]=black-myth-wukong-100. 3. GET /api/guides?draft=true. | Slug: black-myth-wukong-100 | Web 404; API sin documentos (totalDocs = 0) |
| TC-019 | HU-003 / CA6 | Mostrar como texto un script guardado en un paso | Negativo | EP | Paso con descripción maliciosa en guía publicada | 1. Abrir la guía. 2. Observar si se ejecuta el script. | <img src=x onerror=alert(1)> | Se ve como texto; no aparece diálogo alert |
| TC-020 | HU-003 / RN-5 | Ocultar la guía de un juego despublicado | Negativo | Tabla de Decisión | Guía publicada de juego en borrador | 1. Abrir la guía sin sesión. | Guía hollow-knight-silksong-100 / juego hollow-knight-silksong (borrador) | HTTP 404 |
| TC-021 | HU-004 / CA1, CA2 | Marcar y desmarcar un paso actualiza el porcentaje | Positivo | Flujo E2E | Ana con sesión, guía de 3 pasos sin progreso | 1. Marcar paso 1. 2. Ver %. 3. Desmarcar paso 1. 4. Ver %. | Guía: guia-prueba-3-pasos | 33 % tras marcar; 0 % tras desmarcar; cambios guardados en /api/progress |
| TC-022 | HU-004 / CA3 | Calcular el porcentaje con redondeo hacia abajo | Límite | BVA | Ana con sesión | 1. Marcar 0, 1, 2 y 3 pasos de 3. 2. Marcar 199 de 200 en guía de 200. | guia-prueba-3-pasos · guia-prueba-200-pasos | 0 %, 33 %, 66 %, 100 %; 199/200 → 99 % |
| TC-023 | HU-004 / CA4 | Conservar el progreso entre sesiones | Positivo | Flujo E2E | Ana con 2 de 3 pasos marcados | 1. Cerrar sesión. 2. Iniciar sesión. 3. Abrir la guía. | guia-prueba-3-pasos | Muestra 66 % y los 2 pasos marcados |
| TC-024 | HU-004 / CA5 | No duplicar un paso marcado dos veces | Límite | EP | Ana con sesión | 1. Enviar 2 requests en paralelo marcando el mismo paso. 2. Enviar completedSteps con ID repetido y un ID falso. | ["paso-1","paso-1","id-falso"] | completedSteps contiene paso-1 una sola vez; id-falso descartado; % ≤ 100 |
| TC-025 | HU-004 / CA6 | Impedir leer o modificar el progreso de otro usuario | Negativo | Tabla de Decisión | Progreso de Diego existe; sesión de Ana | 1. GET /api/progress/<id de Diego>. 2. PATCH /api/progress/<id de Diego>. | Token de Ana · id de progreso de Diego | HTTP 404 en ambos; progreso de Diego sin cambios |
| TC-026 | HU-004 / CA6 | Crear progreso siempre a nombre del usuario autenticado | Negativo | EP | Sesión de Ana | 1. POST /api/progress con user = id de Diego. | {"user":"<id Diego>","guide":"<id guía>","completedSteps":[]} | Se crea a nombre de Ana (o HTTP 403); nunca a nombre de Diego |
| TC-027 | HU-004 / CA7 | Pedir iniciar sesión al marcar un paso sin sesión | Negativo | EP | Sin sesión | 1. Abrir la guía. 2. Clic en Completado. 3. POST /api/progress sin token. | guia-prueba-3-pasos | Web redirige a /login?next=/guias/guia-prueba-3-pasos; API HTTP 401 |
| TC-028 | HU-004 / RN-1 | Mostrar 0 % en una guía sin pasos | Límite | BVA | Guía guia-vacia publicada sin pasos | 1. Abrir la guía con sesión de Ana. | guia-vacia | Progreso 0 % (no NaN ni error) |
| TC-029 | HU-005 / CA1, CA2 | Mostrar la ficha de juego con datos y trofeos | Positivo | Flujo E2E | Juego elden-ring-shadow-of-the-erdtree publicado con 3 trofeos | 1. Abrir /juegos/elden-ring-shadow-of-the-erdtree. | Slug del juego | Portada, desarrollador FromSoftware, fecha 21/06/2024, plataformas, dificultad, horas; trofeos con tipo y rareza % |
| TC-030 | HU-005 / CA3 | No listar en la ficha guías en borrador | Negativo | EP | Juego publicado con 1 guía publicada y 1 en borrador | 1. Abrir la ficha. 2. Contar las guías. | Guía borrador: elden-ring-jefes-borrador | Solo aparece la guía publicada |
| TC-031 | HU-005 / CA4 | Validar rangos de dificultad y rareza al guardar | Límite | BVA | Sesión de administrador | 1. PATCH juego con dificultad 10.1. 2. Con 10.0. 3. Trofeo con rareza 100.1. 4. Horas 0. | difficulty: 10.1 / 10.0 · rarity: 100.1 · hoursTo100: 0 | 10.1 → HTTP 400; 10.0 → HTTP 200; 100.1 → HTTP 400; 0 → HTTP 400 |
| TC-032 | HU-005 / CA5 | Responder 404 a un juego inexistente o en borrador | Negativo | EP | Juego hollow-knight-silksong en borrador | 1. Abrir /juegos/no-existe. 2. Abrir /juegos/hollow-knight-silksong. | Slugs indicados | Página 404 propia en ambos |
| TC-033 | HU-006 / CA1 | El editor crea una guía y queda en borrador | Positivo | Flujo E2E | Sesión editor.bruno@ludaria.test | 1. POST /api/guides con datos mínimos. 2. Consultar _status. | title: "Guía de prueba editor" · game: elden-ring | HTTP 201; _status = draft; no visible al público |
| TC-034 | HU-006 / CA2 | Impedir que el editor publique por API | Negativo | Tabla de Decisión | Guía en borrador; sesión de editor | 1. PATCH /api/guides/<id> con _status published. | {"_status":"published"} | HTTP 403; la guía sigue en borrador |
| TC-035 | HU-006 / CA3 | El administrador publica y despublica una guía | Positivo | Flujo E2E | Guía en borrador; sesión admin.carla@ludaria.test | 1. Publicar. 2. Abrir la URL sin sesión. 3. Despublicar. 4. Abrir la URL. | Guía "Guía de prueba editor" | Publicada → HTTP 200 en web; despublicada → 404 |
| TC-036 | HU-006 / CA4 | Impedir al lector entrar al panel y crear contenido | Negativo | Tabla de Decisión | Sesión de Ana (lector) | 1. Abrir /admin. 2. POST /api/news. | {"title":"Noticia falsa"} | Panel: "No tienes acceso"; API HTTP 403 |
| TC-037 | HU-006 / CA5 | Impedir que el editor se cambie el rol | Negativo | EP | Sesión de editor | 1. PATCH /api/users/<id de Bruno> con role admin. | {"role":"admin"} | HTTP 403; el rol sigue editor |
| TC-038 | HU-006 / CA6 | Rechazar un slug duplicado sin importar mayúsculas | Negativo | EP | Existe juego con slug elden-ring-shadow-of-the-erdtree | 1. Crear juego con slug en mayúsculas. | slug: Elden-Ring-Shadow-Of-The-Erdtree | HTTP 400 "El slug ya existe" |
| TC-039 | HU-006 / CA8 | Impedir eliminar un juego con guías | Negativo | Tabla de Decisión | Juego con 1 guía; sesión admin | 1. DELETE /api/games/<id>. | Juego elden-ring-shadow-of-the-erdtree | HTTP 400 "El juego tiene guías asociadas"; juego intacto |
| TC-040 | HU-007 / CA1 | Encontrar resultados sin importar tildes ni mayúsculas | Positivo | EP | Existe guía publicada "Pokémon Leyendas Z-A: guía del 100%" | 1. Buscar cada variante. | pokemon · POKÉMON · Pokémon | Los 3 términos devuelven la misma guía |
| TC-041 | HU-007 / CA2 | No devolver contenido en borrador en la búsqueda | Negativo | EP | Guía black-myth-wukong-100 en borrador | 1. Buscar "Wukong". | q=Wukong | No aparece la guía en borrador |
| TC-042 | HU-007 / CA3 | Validar la longitud del término de búsqueda | Límite | BVA | Sin sesión | 1. Buscar con 1, 2, 100 y 101 caracteres. | e · el · x×100 · x×101 | 1 → "Escribe al menos 2 caracteres"; 2 y 100 buscan; 101 se recorta o avisa |
| TC-043 | HU-007 / CA4 | Mostrar como texto un script en el término de búsqueda | Negativo | EP | Sin sesión | 1. Abrir /buscar?q=<script>alert(1)</script>. | q=<script>alert(1)</script> | Término visible como texto; no se ejecuta |
| TC-044 | HU-007 / CA5 | No devolver todo el catálogo con inyección o comodines | Negativo | EP | Sin sesión | 1. Buscar ' OR 1=1 --. 2. Buscar %. 3. Buscar _. | ' OR 1=1 -- · % · _ | Sin error 500; no devuelve todo el catálogo |
| TC-045 | HU-007 / CA6 | Mostrar el estado vacío sin resultados | Negativo | EP | Sin sesión | 1. Buscar un término inexistente. | q=zzqxjuego | "No encontramos resultados para «zzqxjuego»" |

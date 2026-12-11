# Requerimientos del producto — LUDARIA

**Versión:** 1.0
**Fecha:** 10 de diciembre de 2026
**Tipo de solución:** Portal web editorial de guías 100%, trofeos y noticias de videojuegos, con CMS
**Documento relacionado:** `00_caso-de-negocio.md`

---

## 1. Propósito

Definir los requerimientos funcionales y no funcionales para construir un portal web que publique guías paso a paso del 100% de videojuegos, fichas de juego con trofeos, noticias y análisis, y que permita a los lectores registrar su progreso en cada guía.

## 2. Visión y objetivos

La plataforma deberá:

- Convertir guías en video en guías escritas, navegables por capítulos y pasos.
- Advertir con claridad los pasos **perdibles** (irreversibles) antes de que el jugador los alcance.
- Permitir al lector registrado marcar su avance y ver su porcentaje de completitud.
- Ofrecer un flujo editorial controlado: borrador → publicado.
- Mantener la seguridad del contenido no publicado y de los datos de cada usuario.

## 3. Alcance del producto

### 3.1 Incluido

1. Portada.
2. Fichas de juego y trofeos.
3. Guías del 100% (capítulos, pasos, perdibles, coleccionables).
4. Progreso personal del lector.
5. Noticias y análisis.
6. Búsqueda y filtros.
7. Cuentas de usuario, autenticación y perfil.
8. Panel editorial con roles y flujo de publicación.

### 3.2 Fuera del alcance inicial

- Mapa interactivo de coleccionables.
- Foro, comentarios y valoraciones de usuarios.
- Sincronización con PlayStation Network, Steam o Xbox.
- Suscripción de pago ("Ludaria Pro") y pasarela de pagos.
- Exportación de guías a PDF.
- Notificaciones por correo o push.
- Aplicación móvil nativa y multi-idioma.

## 4. Actores y perfiles

| Código | Actor | Responsabilidad principal |
|---|---|---|
| ACT-01 | Visitante | Consulta contenido publicado sin iniciar sesión. |
| ACT-02 | Lector registrado | Consulta contenido, registra su progreso en guías y sigue juegos. |
| ACT-03 | Editor | Crea y edita juegos, guías y noticias; no puede publicar. |
| ACT-04 | Administrador | Publica y despublica contenido, gestiona usuarios y roles. |

## 5. Requerimientos funcionales

Prioridades:

- **P0 — Crítico:** indispensable para el MVP o para la seguridad.
- **P1 — Alto:** necesario para la primera versión pública.
- **P2 — Medio:** mejora posterior.
- **P3 — Futuro:** evolución.

### RF-001. Cuentas y autenticación

| ID | Requerimiento | Prioridad |
|---|---|---|
| RF-001.01 | El sistema deberá permitir que un visitante se registre con nombre de usuario, correo y contraseña. | P0 |
| RF-001.02 | El sistema deberá permitir iniciar sesión con correo y contraseña. | P0 |
| RF-001.03 | El sistema deberá permitir cerrar sesión. | P0 |
| RF-001.04 | El sistema deberá bloquear temporalmente una cuenta tras varios intentos fallidos de inicio de sesión. | P1 |
| RF-001.05 | El sistema deberá exigir una contraseña segura al registrarse. | P0 |
| RF-001.06 | El sistema deberá asignar el rol "Lector" a toda cuenta creada desde el registro público. | P0 |
| RF-001.07 | El sistema deberá permitir recuperar la contraseña. | P2 |

### RF-002. Roles y permisos

| ID | Requerimiento | Prioridad |
|---|---|---|
| RF-002.01 | El sistema deberá manejar los roles Lector, Editor y Administrador. | P0 |
| RF-002.02 | Solo Editor y Administrador deberán poder acceder al panel editorial. | P0 |
| RF-002.03 | Solo el Administrador deberá poder publicar, despublicar y eliminar contenido. | P0 |
| RF-002.04 | Solo el Administrador deberá poder cambiar el rol de un usuario. | P0 |
| RF-002.05 | El sistema deberá validar los permisos en el backend (API), no solo en la interfaz. | P0 |

### RF-003. Juegos

| ID | Requerimiento | Prioridad |
|---|---|---|
| RF-003.01 | El sistema deberá permitir registrar un juego con título, slug, portada, desarrollador, editor, fecha de lanzamiento, plataformas, géneros, dificultad y tiempo estimado al 100%. | P0 |
| RF-003.02 | El sistema deberá mostrar la ficha pública de cada juego publicado. | P0 |
| RF-003.03 | La ficha deberá listar los trofeos del juego con su tipo (platino, oro, plata, bronce) y su rareza. | P1 |
| RF-003.04 | La ficha deberá listar las guías publicadas asociadas al juego. | P0 |
| RF-003.05 | Un lector registrado deberá poder seguir y dejar de seguir un juego. | P2 |

### RF-004. Guías del 100%

| ID | Requerimiento | Prioridad |
|---|---|---|
| RF-004.01 | El sistema deberá permitir crear una guía asociada a un juego, con título, resumen, autor y fecha de actualización. | P0 |
| RF-004.02 | Una guía deberá organizarse en capítulos ordenados, y cada capítulo en pasos ordenados. | P0 |
| RF-004.03 | Cada paso deberá tener título, descripción y, opcionalmente, imagen, requisito previo, recompensa y trofeo asociado. | P0 |
| RF-004.04 | El sistema deberá permitir marcar un paso como **perdible**, con un texto de advertencia. | P0 |
| RF-004.05 | La guía deberá mostrar una alerta visible en los pasos perdibles y un contador de perdibles por capítulo. | P0 |
| RF-004.06 | La guía deberá mostrar un índice de capítulos con la cantidad de pasos de cada uno. | P1 |
| RF-004.07 | El sistema deberá permitir filtrar los pasos de una guía por tipo de marcador (coleccionable, jefe, perdible). | P2 |
| RF-004.08 | La guía deberá permitir navegar al capítulo anterior y al siguiente. | P1 |

### RF-005. Progreso del lector

| ID | Requerimiento | Prioridad |
|---|---|---|
| RF-005.01 | Un lector registrado deberá poder marcar y desmarcar un paso como completado. | P0 |
| RF-005.02 | El sistema deberá calcular el porcentaje de avance de la guía según los pasos completados. | P0 |
| RF-005.03 | El progreso deberá conservarse entre sesiones. | P0 |
| RF-005.04 | Un lector solo deberá poder ver y modificar su propio progreso. | P0 |
| RF-005.05 | Un visitante que intente marcar un paso deberá ser invitado a iniciar sesión. | P1 |
| RF-005.06 | El perfil deberá mostrar las guías en progreso con su porcentaje. | P1 |

### RF-006. Noticias y análisis

| ID | Requerimiento | Prioridad |
|---|---|---|
| RF-006.01 | El sistema deberá permitir crear noticias con título, slug, categoría, imagen, resumen, cuerpo y juego relacionado opcional. | P0 |
| RF-006.02 | El sistema deberá permitir crear análisis con una nota numérica. | P1 |
| RF-006.03 | La portada y el listado de noticias deberán mostrarse de la más reciente a la más antigua. | P1 |
| RF-006.04 | Una noticia podrá incrustar un video de YouTube. | P2 |

### RF-007. Flujo editorial

| ID | Requerimiento | Prioridad |
|---|---|---|
| RF-007.01 | Todo contenido (juego, guía, noticia) deberá tener estado Borrador o Publicado. | P0 |
| RF-007.02 | El contenido en borrador no deberá ser visible para visitantes ni lectores, ni en la web ni en la API. | P0 |
| RF-007.03 | El sistema deberá registrar quién creó y quién modificó por última vez cada contenido, y cuándo. | P1 |
| RF-007.04 | El sistema deberá conservar versiones anteriores del contenido. | P2 |
| RF-007.05 | El slug de cada contenido deberá ser único. | P0 |

### RF-008. Portada

| ID | Requerimiento | Prioridad |
|---|---|---|
| RF-008.01 | La portada deberá mostrar una guía destacada, las últimas guías y las últimas noticias publicadas. | P0 |
| RF-008.02 | Si el lector tiene una guía en progreso, la portada deberá ofrecer "continuar sesión" con su porcentaje. | P2 |

### RF-009. Búsqueda

| ID | Requerimiento | Prioridad |
|---|---|---|
| RF-009.01 | El sistema deberá permitir buscar juegos, guías y noticias por texto. | P1 |
| RF-009.02 | La búsqueda solo deberá devolver contenido publicado. | P0 |
| RF-009.03 | El sistema deberá permitir filtrar por plataforma y tipo de contenido. | P2 |
| RF-009.04 | Si no hay resultados, el sistema deberá mostrar un mensaje de estado vacío. | P1 |

## 6. Requerimientos no funcionales

| ID | Categoría | Requerimiento |
|---|---|---|
| RNF-001 | Seguridad | Las contraseñas deberán almacenarse con hash seguro, nunca en texto plano. |
| RNF-002 | Seguridad | Los permisos deberán validarse en el servidor para cada operación de la API. |
| RNF-003 | Seguridad | El sistema deberá protegerse contra XSS en el contenido enriquecido y en la búsqueda. |
| RNF-004 | Seguridad | Las sesiones deberán expirar después de un tiempo de inactividad. |
| RNF-005 | Seguridad | Los mensajes de error de inicio de sesión no deberán revelar si el correo existe. |
| RNF-006 | Rendimiento | Las páginas públicas deberán cargar en un tiempo razonable. |
| RNF-007 | Rendimiento | La API deberá responder rápido en las operaciones habituales. |
| RNF-008 | Usabilidad | La interfaz deberá ser responsiva: escritorio, tablet y móvil. |
| RNF-009 | Usabilidad | La interfaz deberá seguir el sistema de diseño "Editorial Obsidian". |
| RNF-010 | Accesibilidad | El sitio deberá cumplir pautas básicas de accesibilidad (contraste, texto alternativo, navegación por teclado). |
| RNF-011 | Integridad | Marcar un paso dos veces no deberá duplicar el progreso. |
| RNF-012 | Mantenibilidad | El código deberá estar en un repositorio Git con instrucciones para levantar el proyecto. |
| RNF-013 | SEO | Cada guía, juego y noticia deberá tener URL amigable (slug) y metadatos de título y descripción. |
| RNF-014 | Disponibilidad | El ambiente de pruebas deberá poder levantarse localmente con datos de ejemplo. |

## 7. Reglas de negocio

| ID | Regla |
|---|---|
| RN-001 | Solo el contenido publicado es visible fuera del panel editorial. |
| RN-002 | Un Editor no puede publicar; solo el Administrador. |
| RN-003 | El progreso pertenece a un lector y a una guía; nadie más puede leerlo ni cambiarlo. |
| RN-004 | El porcentaje de avance = pasos completados / pasos totales de la guía. |
| RN-005 | Todo paso perdible debe mostrar su advertencia antes del contenido del paso. |
| RN-006 | El registro público siempre crea cuentas con rol Lector. |
| RN-007 | Un juego despublicado oculta su ficha, pero no borra el progreso de los lectores. |
| RN-008 | La nota de un análisis va de 0 a 10. |

## 8. Entidades de datos (colecciones de Payload)

| Colección | Campos principales |
|---|---|
| `users` | username, email, password (hash), role, createdAt |
| `games` | title, slug, cover, developer, publisher, releaseDate, platforms[], genres[], difficulty, hoursTo100, trophies[], _status |
| `guides` | title, slug, game → games, summary, author, chapters[ { title, order, steps[ { title, description, image, prerequisite, reward, trophy, isMissable, missableWarning, markerType } ] } ], _status |
| `news` | title, slug, category, cover, excerpt, body, game → games, score, youtubeUrl, _status |
| `progress` | user → users, guide → guides, completedSteps[], updatedAt |
| `media` | imagen, alt |

## 9. Criterios de aceptación del MVP

1. Un visitante puede leer portada, fichas, guías y noticias publicadas.
2. Un visitante puede registrarse e iniciar sesión.
3. Un lector puede marcar pasos y ver su porcentaje de avance, y este se conserva.
4. Los pasos perdibles muestran su alerta.
5. Un Editor puede crear contenido en borrador y no puede publicarlo.
6. Un Administrador puede publicar y despublicar.
7. Ningún contenido en borrador aparece en la web, la búsqueda ni la API pública.
8. Ningún usuario puede leer ni modificar el progreso de otro.

# Historias de Usuario Base — LUDARIA

**Versión:** 1.0 (base, sin auditar)
**Fecha:** 10 de diciembre de 2026
**Documento base:** `requerimientos-ludaria.md` v1.0
**Estado:** Pendiente de auditoría (Fase 1 del pipeline QA)

> Estas historias se escribieron directamente desde los requerimientos, como llegan normalmente a QA. Sus criterios de aceptación están **incompletos o son ambiguos, como pasa en la realidad**: la auditoría con IA (skill `auditar-requisitos-edge-cases`) los revisará y producirá las HU refinadas.

---

### HU-001: Registro e inicio de sesión

* **Trazabilidad:** RF-001.01, RF-001.02, RF-001.03, RF-001.04, RF-001.05, RF-001.06 | **Prioridad:** P0
* **Historia:**

  *Como* visitante de Ludaria,

  *Quiero* crear una cuenta e iniciar sesión,

  *Para* guardar mi progreso en las guías.

* **Criterios de Aceptación actuales (Incompletos/Ambiguos):**

  1. El visitante se registra con usuario, correo y contraseña.
  2. La contraseña tiene que ser segura.
  3. Si el correo ya existe, sale un error.
  4. Al iniciar sesión con datos correctos entra a su perfil; si son incorrectos, sale un mensaje de error.
  5. Después de varios intentos fallidos la cuenta se bloquea un rato.
  6. El usuario puede cerrar sesión.

---

### HU-002: Consultar una guía del 100% con alertas de perdibles

* **Trazabilidad:** RF-004.01 a RF-004.06, RF-004.08, RN-005 | **Prioridad:** P0
* **Historia:**

  *Como* jugador (visitante o lector),

  *Quiero* leer una guía del 100% organizada por capítulos y pasos, con avisos de los pasos perdibles,

  *Para* completar el juego sin perder ningún trofeo.

* **Criterios de Aceptación actuales (Incompletos/Ambiguos):**

  1. La guía muestra el título, el juego, la fecha de actualización y un resumen.
  2. Se ve un índice con los capítulos y cuántos pasos tiene cada uno.
  3. Los pasos se muestran en orden dentro de cada capítulo.
  4. Los pasos perdibles muestran una alerta bien visible.
  5. Se puede pasar al capítulo siguiente o al anterior.
  6. La guía carga rápido.

---

### HU-003: Marcar mi progreso en una guía

* **Trazabilidad:** RF-005.01 a RF-005.05, RN-003, RN-004, RNF-011 | **Prioridad:** P0
* **Historia:**

  *Como* lector registrado,

  *Quiero* marcar los pasos de una guía que ya completé,

  *Para* saber cuánto me falta para el 100%.

* **Criterios de Aceptación actuales (Incompletos/Ambiguos):**

  1. Cada paso tiene una casilla de "Completado".
  2. Al marcarla, el porcentaje de avance se actualiza.
  3. Si la desmarco, el porcentaje baja.
  4. Mi progreso se guarda y lo veo al volver.
  5. Si no inicié sesión y quiero marcar un paso, me pide entrar.
  6. Nadie más puede ver mi progreso.

---

### HU-004: Ficha de juego con trofeos y guías

* **Trazabilidad:** RF-003.01 a RF-003.04, RN-007 | **Prioridad:** P0
* **Historia:**

  *Como* jugador,

  *Quiero* ver la ficha de un juego con sus datos, sus trofeos y sus guías,

  *Para* decidir qué guía seguir y cuánto me va a costar el platino.

* **Criterios de Aceptación actuales (Incompletos/Ambiguos):**

  1. La ficha muestra portada, título, desarrollador, fecha de lanzamiento, plataformas y dificultad.
  2. Se ve la lista de trofeos con su tipo y su rareza.
  3. Aparecen las guías de ese juego.
  4. Si el juego no existe, sale un error.

---

### HU-005: Crear y publicar contenido desde el panel editorial

* **Trazabilidad:** RF-002.01 a RF-002.05, RF-007.01 a RF-007.03, RF-007.05, RN-001, RN-002 | **Prioridad:** P0
* **Historia:**

  *Como* miembro del equipo editorial,

  *Quiero* crear guías, juegos y noticias como borrador y publicarlos cuando estén listos,

  *Para* que el público solo vea contenido terminado.

* **Criterios de Aceptación actuales (Incompletos/Ambiguos):**

  1. Editores y administradores entran al panel; los lectores no.
  2. Todo contenido nuevo se guarda como borrador.
  3. El administrador puede publicar y despublicar; el editor no.
  4. Lo que está en borrador no se ve en la web.
  5. No puede haber dos contenidos con el mismo slug.
  6. Queda registrado quién hizo el último cambio.

---

### HU-006: Buscar juegos, guías y noticias

* **Trazabilidad:** RF-009.01, RF-009.02, RF-009.04, RNF-003 | **Prioridad:** P1
* **Historia:**

  *Como* visitante,

  *Quiero* buscar por texto en todo el portal,

  *Para* encontrar rápido la guía o la noticia que necesito.

* **Criterios de Aceptación actuales (Incompletos/Ambiguos):**

  1. La barra de búsqueda está en el encabezado de todas las páginas.
  2. Los resultados incluyen juegos, guías y noticias.
  3. Solo salen resultados publicados.
  4. Si no hay resultados, se muestra un mensaje.
  5. La búsqueda es segura.

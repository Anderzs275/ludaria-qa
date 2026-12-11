# Fase 3 · Estrategia de Risk-Based Testing — LUDARIA

| Campo | Valor |
|---|---|
| Skill | `estrategia-risk-based-testing` |
| Entrada | `02_casos-prueba.md` (45 casos, 7 HU) + edge cases críticos de `01_auditoria-requisitos.md` |
| Fecha | 10 de diciembre de 2026 |

## 1. Contexto y Restricciones

- **Sistema / Release:** LUDARIA MVP v1.0, portal de guías 100% y noticias (Next.js + Payload CMS 3 + PostgreSQL).
- **Restricción operativa:** **40 horas** de QA (D-24) para 45 casos formales + sesiones exploratorias.
- **Factores de probabilidad del contexto:**
  - Todo el código es **nuevo** y lo construye un equipo de una persona asistida por IA.
  - Payload CMS es un framework maduro en **autenticación** (hash, bloqueo, sesiones), pero el **control de acceso, los borradores y los hooks** se configuran a mano en cada colección. Un `access` olvidado deja la API abierta.
  - El cálculo de progreso, la búsqueda sin tildes y la lógica de perdibles son **código propio**, sin pruebas previas.
  - React escapa el texto por defecto, lo que reduce (sin eliminar) el riesgo de XSS. El texto enriquecido es la excepción.

## 2. Matriz de Priorización RBT

| Orden | Módulo / Riesgo | Casos | $I$ | $P$ | $R = I \times P$ | Nivel / Prioridad | Horas | Estrategia QA | Justificación |
|---|---|---|:-:|:-:|:-:|---|:-:|---|---|
| 1 | **Control de acceso editorial en la API** (rol × operación) | TC-033, TC-034, TC-035, TC-036, TC-037 | 5 | 5 | **25** | Crítico (P1) | 5 | Tabla de decisión completa rol × operación por API, publicar/despublicar E2E | I: un editor o lector que publica o se sube el rol compromete todo el portal. P: cada colección necesita su propia función `access` y su control de campo `role`; es código nuevo y fácil de olvidar. |
| 2 | **Fuga de contenido en borrador** (web, API, búsqueda, ficha) | TC-018, TC-020, TC-030, TC-041 | 5 | 5 | **25** | Crítico (P1) | 5 | Acceso directo por URL y API, `?draft=true`, relaciones, búsqueda | I: spoilers, guías incompletas y daño a la reputación editorial. P: Payload devuelve borradores con `?draft=true` si el `read` no filtra por `_status`; además hay 4 puntos de salida distintos. |
| 3 | **Escalada de rol en el registro** | TC-007 | 5 | 4 | **20** | Crítico (P1) | 2 | Payload directo con `role` en el payload | I: cualquiera se convierte en admin. P: Payload permite crear usuarios con todos los campos salvo que el campo `role` tenga `access.create`. |
| 4 | **IDOR en el progreso** | TC-025, TC-026, TC-027 | 5 | 4 | **20** | Crítico (P1) | 4 | Dos cuentas, manipulación de IDs en GET/PATCH/POST | I: exposición y alteración de datos de otros usuarios. P: el filtro por dueño es un `access` personalizado; el `user` del POST debe forzarse en un hook. |
| 5 | **Cálculo de progreso e idempotencia** | TC-021, TC-022, TC-023, TC-024, TC-028 | 4 | 4 | **16** | Crítico (P1) | 4 | BVA (0, 1/3, 2/3, 3/3, 199/200, 0/0), doble clic en paralelo, IDs repetidos/falsos | I: es la función estrella; un % falso hace perder el platino. P: lógica propia con redondeo, deduplicación y concurrencia. |
| 6 | **XSS en contenido y búsqueda** | TC-019, TC-043 | 5 | 3 | **15** | Alto (P2) | 3 | Payloads XSS almacenado y reflejado | I: ejecución de scripts a todos los lectores. P: React escapa por defecto, pero el render de texto enriquecido y `dangerouslySetInnerHTML` son vectores. |
| 7 | **Alertas de perdibles y orden de pasos** | TC-015, TC-016, TC-017 | 4 | 3 | **12** | Alto (P2) | 3 | Revisión E2E de la guía principal, extremos de navegación | I: es la promesa de valor del producto. P: componente nuevo, pero de lógica simple. |
| 8 | **Búsqueda: tildes, longitud e inyección** | TC-040, TC-042, TC-044, TC-045 | 3 | 4 | **12** | Alto (P2) | 3 | EP de tildes, BVA de longitud, comodines `%` y `_` | I: si no encuentra "Pokémon", el usuario se va; hay workaround (navegar). P: PostgreSQL necesita `unaccent` o un campo normalizado; los comodines de `like` no se escapan solos. |
| 9 | **Autenticación y bloqueo** | TC-009, TC-010, TC-011, TC-012, TC-013, TC-014 | 5 | 2 | **10** | Alto (P2) | 3 | BVA de intentos (4/5), mensaje genérico, logout, inyección | I: acceso indebido a cuentas. P: la autenticación de Payload es madura; solo se configura `maxLoginAttempts` y `lockTime`. |
| 10 | **Registro y validaciones de datos** | TC-001, TC-002, TC-003, TC-004, TC-005, TC-006, TC-008 | 3 | 3 | **9** | Medio (P3) | 2 | Happy path + BVA de contraseña y usuario | I: falla con workaround (reintentar con otros datos). P: validaciones propias sobre campos de Payload. |
| 11 | **Integridad editorial** (slug único, juego con guías) | TC-038, TC-039 | 3 | 3 | **9** | Medio (P3) | 2 | Casos negativos por API | I: URLs ambiguas o guías huérfanas. P: unicidad sin mayúsculas y bloqueo de borrado son hooks propios. |
| 12 | **Ficha de juego y validaciones de rangos** | TC-029, TC-031, TC-032 | 3 | 2 | **6** | Medio (P3) | 2 | Happy path + BVA de dificultad/rareza | I: datos incoherentes visibles. P: validaciones `min`/`max` nativas de Payload. |
| 13 | **Responsive de la alerta de perdible (375 px)** | HU-003 CA8 (exploratorio) | 3 | 2 | **6** | Medio (P3) | 1 | Sesión exploratoria acotada en viewport móvil | I: en móvil se consulta la guía mientras se juega. P: Tailwind responsive basado en el diseño de Stitch. |
| 14 | **Rendimiento (LCP ≤ 2,5 s, API ≤ 500 ms)** | RT-07 (sin TC formal) | 2 | 2 | **4** | Bajo (P4) | 1 | Smoke con Lighthouse sobre portada y guía | I: el MVP tiene pocos datos y pocos usuarios. P: Next.js con renderizado en servidor. |
| | **Total** | **45 casos** | | | | | **40** | | |

**Verificación aritmética:** 5 + 5 + 2 + 4 + 4 + 3 + 3 + 3 + 3 + 2 + 2 + 2 + 1 + 1 = **40 h** ✅

## 3. Distribución del Esfuerzo y Riesgo Residual

| Prioridad | Áreas | Casos | Horas | % del esfuerzo |
|---|:-:|:-:|:-:|:-:|
| P1 · Crítico | 5 | 18 | 20 | 50 % |
| P2 · Alto | 4 | 15 | 12 | 30 % |
| P3 · Medio | 4 | 12 + 1 exploratorio | 7 | 17,5 % |
| P4 · Bajo | 1 | smoke | 1 | 2,5 % |
| **Total** | **14** | **45** | **40** | **100 %** |

- **Cobertura P1 + P2:** **80 %** del esfuerzo (32 de 40 h), en el límite superior del rango 65–80 %.
- **Orden de ejecución en la Fase 5:**
  1. **P1:** TC-034, TC-036, TC-037, TC-033, TC-035 → TC-018, TC-020, TC-030, TC-041 → TC-007 → TC-025, TC-026, TC-027 → TC-022, TC-024, TC-021, TC-023, TC-028
  2. **P2:** TC-019, TC-043 → TC-016, TC-015, TC-017 → TC-040, TC-044, TC-042, TC-045 → TC-011, TC-012, TC-010, TC-014, TC-009, TC-013
  3. **P3:** TC-001 a TC-006, TC-008 → TC-038, TC-039 → TC-029, TC-031, TC-032
- **Riesgo residual asumido:**
  - **Rendimiento (P4):** solo smoke con Lighthouse; no se hacen pruebas de carga ni de concurrencia masiva.
  - **Edición concurrente de dos editores (D-19):** gana el último guardado; aceptado por el PO y no se prueba.
  - **Caché tras despublicar (PA-02):** se cubre solo en exploratorio (charter CH-02).
  - **Expiración de sesión a las 2 h (D-06):** se verifica por configuración, no esperando el tiempo real.
  - **Accesibilidad (RNF-010) y SEO (RNF-013):** fuera de esta ronda; recomendado para la siguiente.

## 4. Criterios de Salida (Go / No-Go)

- **GO:**
  - 100 % de los casos P1 ejecutados y aprobados (18/18).
  - 0 defectos críticos o bloqueantes abiertos (control de acceso, fuga de borradores, IDOR, escalada de rol).
  - Tasa de éxito ≥ 90 % en P2.
  - Ningún caso `BLOCKED` en P1.
- **GO con condiciones:**
  - Defectos abiertos solo en P3/P4, con fecha de corrección y workaround documentado.
- **NO-GO:**
  - Cualquier fallo abierto en P1.
  - Tasa de fallo > 10 % en P2.
  - Cualquier fuga de contenido en borrador o de datos de otro usuario, aunque sea en un caso P2/P3.

## 5. Mensaje Ejecutivo para Aprobación de Stakeholders

> **Asunto: Alcance de pruebas LUDARIA MVP v1.0 — 40 h basadas en riesgo**
>
> Para el MVP de Ludaria concentramos el **80 % de las 40 horas de QA** en lo que puede dañar el negocio: que alguien sin permiso publique o se haga administrador, que se filtren guías en borrador, que un usuario vea o cambie el progreso de otro y que el porcentaje de avance sea incorrecto. Esos 18 casos críticos deben pasar al 100 % para salir. La búsqueda, los perdibles, el XSS y el inicio de sesión tienen cobertura completa (P2). Registro, ficha de juego y reglas editoriales se prueban en su camino principal y bordes (P3). **Riesgo residual aceptado:** rendimiento solo con un smoke, sin pruebas de carga; la edición simultánea de dos editores sigue la regla "gana el último"; accesibilidad y SEO quedan para la siguiente ronda.

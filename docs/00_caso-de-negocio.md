# Caso de negocio — LUDARIA

**Portal editorial de guías 100%, trofeos y noticias de videojuegos en español**

| Campo | Valor |
|---|---|
| Versión | 1.0 |
| Fecha | 10 de diciembre de 2026 |
| Tipo de solución | Portal web editorial con CMS (Next.js + Payload CMS + PostgreSQL) |
| Proyecto | Proyecto Final · Especialización en QA & Testing Engineering con IA |

---

## 1. Contexto

El autor del proyecto produce contenido de videojuegos en video desde hace años: un canal de **noticias y análisis con nota** y un canal de **guías al 100%** (Anderzs 100%), con investigación de trofeos ya verificada para más de 29 juegos. Ese conocimiento vive hoy en guiones y notas personales, y solo se publica en formato video.

Los portales de referencia en español (Vandal, 3DJuegos, Eurogamer España) combinan noticias, análisis y guías. Las **guías de trofeos y del 100%** son de los contenidos más buscados en Google, porque el jugador las consulta *mientras juega*, paso a paso.

## 2. El problema

| Dolor | Qué pasa hoy |
|---|---|
| **Conocimiento atrapado en video** | La investigación de cada guía (perdibles, coleccionables, orden de pasos) solo existe dentro de un video de 30-60 min. No se puede buscar ni consultar a mitad de partida. |
| **Perder un trofeo perdible** | Las guías tradicionales son texto largo; el jugador no ve a tiempo la advertencia de un paso irreversible y pierde el platino (decenas de horas). |
| **Sin seguimiento del avance** | El jugador no sabe qué pasos ya hizo ni cuánto le falta; usa hojas de cálculo o capturas. |
| **Publicación manual y sin control** | No hay flujo editorial: no se distingue un borrador de una guía publicada ni quién la editó. |

## 3. La propuesta: LUDARIA

Un portal web que convierte cada guía en video en una **guía interactiva paso a paso**, donde el jugador:

- ve la ficha del juego con sus trofeos y su dificultad;
- sigue la guía por capítulos y **marca cada paso como completado**;
- ve su **porcentaje de avance** y las **alertas de perdibles** antes de llegar al punto sin retorno;
- lee noticias y análisis del mismo equipo editorial.

Y un **panel editorial** (Payload CMS) donde el equipo crea juegos, guías y noticias con un flujo **borrador → publicado**.

### Un trabajo, dos formatos

Cada guion del canal 100% se convierte en guía escrita y cada análisis en video en un artículo con nota. Cada artículo incrusta su video y cada video enlaza su artículo: los dos canales se alimentan entre sí.

## 4. Alcance

| Incluido en el MVP | Fuera del alcance inicial |
|---|---|
| Portada con guías y noticias destacadas | Mapa interactivo de coleccionables |
| Ficha de juego (datos, trofeos, guías asociadas) | Foro y comentarios |
| Guía del 100% con capítulos, pasos, perdibles y trofeos | Sincronización con PSN / Steam / Xbox |
| Progreso personal por guía (marcar pasos, % avance) | Suscripción "Ludaria Pro" y pagos |
| Noticias y análisis con nota | Exportar guía a PDF |
| Búsqueda y filtros | Aplicación móvil nativa |
| Registro, inicio de sesión y perfil básico | Notificaciones push / correo |
| Panel editorial con roles y flujo borrador → publicado | Multi-idioma |

## 5. Actores

| Código | Actor | Qué hace |
|---|---|---|
| ACT-01 | Visitante | Lee portada, fichas, guías y noticias publicadas |
| ACT-02 | Lector registrado | Además, guarda su progreso y sigue juegos |
| ACT-03 | Editor | Crea y edita contenido; lo deja en borrador |
| ACT-04 | Administrador | Publica, despublica, gestiona usuarios y roles |

## 6. Arquitectura

| Capa | Tecnología |
|---|---|
| Interfaz | Next.js (App Router) + Tailwind, diseño "Editorial Obsidian" exportado de Google Stitch |
| Backend / CMS | Payload CMS 3 (embebido en Next.js): panel admin, autenticación, control de acceso, borradores y API REST |
| Datos | PostgreSQL |
| Pruebas | Playwright (E2E y API) |

## 7. Riesgos del negocio

| Riesgo | Impacto | Mitigación |
|---|---|---|
| Contenido en borrador visible al público (spoilers, guías incompletas) | Alto | Control de acceso en el backend, no solo en la UI; pruebas de acceso directo por URL/API |
| Un lector modifica contenido o progreso ajeno | Crítico | Permisos por rol y por dueño del registro; pruebas de autorización (401/403) |
| Cálculo de progreso incorrecto | Alto | Reglas de cálculo definidas; pruebas de valores límite (0 %, 100 %, guía sin pasos) |
| Perdible no visible a tiempo | Alto | Alerta obligatoria en pasos marcados como perdibles; pruebas de UI |
| Inyección (XSS) en contenido o búsqueda | Alto | Sanitización del texto enriquecido y de la búsqueda; pruebas de seguridad |
| Baja adopción | Medio | Contenido inicial con guías ya investigadas; SEO por juego |

## 8. Indicadores de éxito

| Indicador | Meta del MVP |
|---|---|
| Guías publicadas al lanzamiento | ≥ 5 |
| Tiempo de carga de una guía | ≤ 2,5 s (LCP) |
| Contenido en borrador expuesto al público | 0 casos |
| Casos de prueba P1 aprobados antes de salir | 100 % |

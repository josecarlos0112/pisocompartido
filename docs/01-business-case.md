# 1. Business Case — piso/compartido

**Equipo:** José Carlos Zorrilla · Dmitry Kravets · Jorge Romojaro · Mohamed ElGhali Sabil
**Fecha:** diciembre 2026 · Grado en Ingeniería Informática, UAX

## 1.1 Problema
En un piso compartido los gastos comunes (compra, luz, internet, productos de limpieza) los paga cada vez una persona distinta. Las cuentas se llevan de memoria, en notas del móvil o en el grupo de WhatsApp, y las tareas de limpieza se reparten "de palabra". El resultado:

- Nadie sabe con exactitud quién debe a quién.
- Para cuadrar se hacen muchas transferencias pequeñas, a veces cruzadas (A paga a B y B paga a A).
- Las tareas se olvidan o recaen siempre en las mismas personas, lo que genera roces.

## 1.2 Usuarios objetivo
| Perfil | Necesidad principal |
|---|---|
| Estudiante universitario en piso compartido (18–26 años) | Apuntar gastos rápido desde el móvil y saber cuánto debe |
| Joven trabajador que comparte piso (25–35 años) | Saldar cuentas a fin de mes con el mínimo de transferencias |
| "Responsable" del piso (quien suele organizar) | Repartir tareas de forma justa sin tener que recordarlas |

Contexto: Madrid es una ciudad con una gran población universitaria y alquileres altos, donde compartir piso es habitual también entre jóvenes que ya trabajan.

## 1.3 Alternativas analizadas
| Alternativa | Ventajas | Limitaciones para nuestro caso |
|---|---|---|
| Hoja de cálculo compartida | Gratis, flexible | Incómoda en el móvil, fórmulas frágiles, sin tareas |
| Grupo de WhatsApp | Todos lo usan | No calcula nada, la información se pierde |
| Splitwise | Líder del mercado, muy completo | Orientado a viajes y grupos genéricos; sin gestión de tareas; funciones clave tras suscripción |
| Tricount | Sencillo | Sin tareas domésticas ni rotaciones |
| Apps de tareas (Todoist, etc.) | Buenas para tareas | No gestionan dinero |

**Hueco detectado:** ninguna de las opciones habituales combina *gastos + tareas rotativas* pensadas para la convivencia diaria de un piso.

## 1.4 Propuesta de valor
> **Cuentas claras, piso en paz.** Una app web que en un solo sitio dice cuánto debe cada uno, cómo saldarlo con el mínimo de transferencias y a quién le toca cada tarea esta semana.

Diferenciadores:
1. **Liquidación óptima**: algoritmo que reduce el número de transferencias necesarias.
2. **Tareas con rotación automática** semanal, sin que nadie tenga que reasignarlas.
3. **Unirse con un código** de 6 caracteres, sin enlaces ni invitaciones por email.
4. **Web móvil**: sin instalar nada, funciona en cualquier teléfono.
5. **Identidad visual propia** (ticket de supermercado) que la hace reconocible.

## 1.5 Alcance del MVP
**Dentro:**
- Registro e inicio de sesión con email.
- Crear piso y unirse con código de invitación.
- Apuntar gastos (quién pagó, entre quién se reparte) y borrarlos.
- Saldo de cada miembro y lista de transferencias mínimas.
- Tareas con rotación semanal y marcado como hecha.

**Fuera (roadmap):** pagos integrados (Bizum), gastos recurrentes (alquiler), notificaciones, escaneo de tickets con IA, repartos por porcentaje, app nativa.

## 1.6 Modelo de negocio (visión)
- **Freemium:** gratis para 1 piso y funciones básicas.
- **Premium (~1,99 €/mes por piso):** gastos recurrentes, recordatorios, exportación, escaneo de tickets.
- **B2B:** licencias para residencias de estudiantes y operadores de *coliving*, que gestionan muchos pisos.

Coste operativo del MVP: **0 €** (planes gratuitos de Supabase, Vercel y GitHub).

## 1.7 Herramientas y agentes de IA previstos
| Fase | Herramienta | Uso |
|---|---|---|
| Ideación y negocio | Claude (chat) | Generar y comparar ideas, análisis de alternativas |
| Requisitos y planificación | Claude | Historias de usuario, WBS, riesgos |
| Diseño UI | Claude Design | Tres direcciones visuales para elegir |
| Desarrollo | Claude (agente de código) | Generación de código React, SQL y tests |
| Infraestructura | Claude con navegador | Creación de repo, Supabase y Vercel guiada |
| Testing | Claude + Vitest/Playwright | Generación de casos de prueba |

Detalle y evaluación en `08-uso-ia.md`.

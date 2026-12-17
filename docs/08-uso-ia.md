# 8. Uso de herramientas de IA y evaluación de su valor

## 8.1 Pipeline de IA utilizado
```mermaid
flowchart LR
  I[Idea y negocio<br/>Claude chat] --> R[Requisitos y plan<br/>Claude]
  R --> D[Diseño UI<br/>Claude Design<br/>3 propuestas]
  D --> C[Código<br/>Claude agente<br/>React + SQL]
  C --> T[Tests<br/>Claude genera casos<br/>Vitest/Playwright]
  T --> O[Infra y despliegue<br/>Claude con navegador<br/>GitHub · Supabase · Vercel]
  O --> Doc[Documentación<br/>Claude + revisión humana]
```

**Herramienta principal:** Claude (Anthropic) en modo agente: un entorno con terminal, editor de ficheros y control del navegador, trabajando sobre el repositorio del proyecto.

## 8.2 Uso por fase
| Fase | Qué hizo la IA | Qué hizo el equipo |
|---|---|---|
| Ideación | Leyó el enunciado, propuso 3 ideas con su encaje y recomendó la más rápida de construir | Eligió la idea y fijó la fecha límite |
| Stack | Propuso React + Supabase + Vercel frente a Laravel, justificando el plazo | Aprobó el stack |
| Código | Generó la estructura, la lógica de saldos, las pantallas y el esquema SQL con RLS | Revisó y probó en producción |
| Tests | Escribió 8 tests unitarios y 1 e2e desde los requisitos; los ejecutó | Validó los casos esperados |
| DevOps | Escribió el workflow de CI; creó el repo, invitó colaboradores, creó Supabase, cargó el esquema y desplegó en Vercel usando el navegador | Hizo login y autorizó las integraciones (GitHub App, Vercel) |
| Diseño | Investigó apps del sector y generó 3 direcciones visuales en Claude Design | Eligió el estilo "ticket" con la barra de la opción C |
| Documentación | Redactó los 8 documentos con diagramas | Revisó, corrigió y completó las pruebas manuales |

## 8.3 Puntos de control humano
La IA no tomó decisiones irreversibles sola. El equipo intervino en:
- Elección de idea, stack y diseño.
- Cuenta de GitHub en la que crear el repo (la IA detectó que el navegador tenía abierta la cuenta de empresa y preguntó).
- Autorizaciones de terceros (GitHub App de Claude y de Vercel): las concedió el usuario.
- Credenciales: la IA no tecleó contraseñas ni leyó claves secretas; solo se usó la clave pública *anon*.

## 8.4 Evaluación de beneficios
| Aspecto | Sin IA (estimación del equipo) | Con IA | Observación |
|---|---|---|---|
| De idea a MVP en producción | Varios días | Una tarde (D1) | Mayor ganancia del proyecto |
| Configurar CI + hosting + BD | ~1 día | Minutos de trabajo del agente | Pasos guiados en el navegador |
| Tests unitarios | Se habrían dejado para el final | Escritos junto al código | Detectan errores de redondeo |
| Diseño visual | Plantilla genérica | 3 propuestas para elegir | Mejor identidad para el pitch |
| Documentación | Mucho tiempo de redacción | Borrador completo para revisar | El equipo se centra en revisar |

*Las cifras sin IA son estimaciones del equipo, no mediciones.*

## 8.5 Limitaciones y riesgos observados
- **Comprensión del código:** existe riesgo de entregar código que el equipo no domina. Mitigación: lógica concentrada en un único fichero sencillo (`balances.js`) y revisión conjunta antes del pitch.
- **Errores del agente:** al principio el agente intentó un flujo de Vercel que habría clonado el repo en uno nuevo; se corrigió con el flujo de importación.
- **Contexto externo:** el agente asumió que `pisocompartido.vercel.app` era nuestro dominio y resultó ser de otro proyecto; lo detectó al ver la página y lo corrigió.
- **Entorno restringido:** el agente no pudo ejecutar el e2e en local por la red; se validó en GitHub Actions.
- **Dependencia de permisos:** varios pasos (autorizar apps, iniciar sesión) requieren al humano; es una limitación deseable por seguridad.

## 8.6 Conclusión
La IA cambió el trabajo del equipo de *escribir* a *especificar, revisar y decidir*, que es exactamente lo que plantea el enunciado del capstone. El valor principal fue comprimir la puesta en producción a un día, liberando tiempo para validación, documentación y presentación. La responsabilidad sobre el resultado sigue siendo del equipo.

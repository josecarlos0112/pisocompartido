# 3. Plan del proyecto

## 3.1 Enfoque
Plazo real disponible: **4 días** (17–21 de diciembre de 2026). Se sigue un enfoque iterativo apoyado en el **Modelo en V**: cada fase de definición tiene su fase de verificación asociada.

```mermaid
flowchart LR
  A[Business case] --> B[Requisitos]
  B --> C[Arquitectura lógica]
  C --> D[Arquitectura física]
  D --> E[Codificación]
  E --> F[Tests unitarios]
  F --> G[Tests de integración / e2e]
  G --> H[Validación con usuarios / demo]
  D -. verifica .- F
  C -. verifica .- G
  B -. verifica .- H
```

| Fase de definición | Verificación asociada |
|---|---|
| Requisitos (RF/HU) | Validación en demo con usuarios reales del piso |
| Arquitectura lógica | Tests e2e del flujo completo |
| Arquitectura física / diseño de módulos | Tests unitarios de `balances.js` |

## 3.2 Equipo y responsabilidades
| Miembro | Rol | Responsabilidades |
|---|---|---|
| José Carlos Zorrilla | Tech lead · Backend · DevOps | Arquitectura, BD y seguridad (Supabase), CI/CD, despliegue |
| Dmitry Kravets | Frontend · QA | Pantallas React, diseño, pruebas e informe de pruebas |
| Jorge Romojaro | Producto · Documentación | Business case, requisitos, guía de usuario, guion del pitch |
| Mohamed ElGhali Sabil | Demo · Validación | Demo en vivo, validación con usuarios y apoyo en pruebas manuales |

Matriz RACI resumida (R = responsable, A = aprueba, C = consultado):

| Entregable | José | Dmitry | Jorge | Mohamed |
|---|---|---|---|---|
| Business case | C | C | R/A | C |
| Requisitos | C | C | R/A | C |
| Arquitectura lógica y física | R/A | C | C | C |
| MVP (código) | R/A | R | C | C |
| Informe de pruebas | C | R/A | C | R |
| Guía de usuario | C | C | R/A | C |
| Slides y pitch | R | R | R/A | R |

## 3.3 Estructura de descomposición del trabajo (WBS)
```
1. Gestión
   1.1 Definir idea y alcance
   1.2 Plan, roles y riesgos
2. Análisis
   2.1 Business case
   2.2 Requisitos e historias de usuario
3. Diseño
   3.1 Arquitectura lógica
   3.2 Arquitectura física y modelo de datos
   3.3 Diseño UI (3 propuestas → 1 elegida)
4. Construcción
   4.1 Repositorio y CI
   4.2 Base de datos + RLS
   4.3 Autenticación
   4.4 Pisos e invitaciones
   4.5 Gastos y balance
   4.6 Tareas con rotación
   4.7 Rediseño visual
5. Pruebas
   5.1 Tests unitarios
   5.2 Test e2e
   5.3 Pruebas manuales con 2+ usuarios
6. Despliegue
   6.1 Supabase (producción)
   6.2 Vercel (producción)
7. Cierre
   7.1 Documentación (8 docs)
   7.2 Slides y ensayo del pitch
```

## 3.4 Cronograma e hitos
| Día | Fecha | Trabajo | Hito |
|---|---|---|---|
| D1 | Jue 17/12 | Idea, stack, repo, MVP funcional, BD, despliegue, rediseño | **H1: MVP en producción** ✅ |
| D2 | Vie 18/12 | Documentación completa, pruebas manuales con usuarios | **H2: Docs v1** |
| D3 | Sáb 19/12 | Slides, correcciones de errores encontrados, revisión de docs | **H3: Pitch v1** |
| D4 | Dom 20/12 | Ensayo con cronómetro, ajustes finales | **H4: Congelación** |
| — | Lun 21/12 | Presentación | **H5: Entrega** |

Ruta crítica: *BD + RLS → Gastos y balance → Despliegue → Demo*. Si alguna de estas falla, no hay demo; por eso se hicieron el primer día.

## 3.5 Registro de riesgos
| ID | Riesgo | Prob. | Impacto | Mitigación |
|---|---|---|---|---|
| R1 | Plazo muy corto (4 días) | Alta | Alto | Alcance MVP cerrado; lo no esencial al roadmap |
| R2 | Caída de Supabase/Vercel durante la demo | Baja | Alto | Llevar vídeo/capturas grabadas como respaldo |
| R3 | Error de seguridad que exponga datos de otros pisos | Media | Alto | RLS en todas las tablas; pruebas con 2 cuentas |
| R4 | Errores de redondeo en el reparto | Media | Medio | Redondeo a céntimos y tests unitarios |
| R5 | Dependencia de la IA genera código que el equipo no entiende | Media | Medio | Revisión del código por el equipo; lógica en funciones simples |
| R6 | Reparto de trabajo desigual en el grupo | Media | Medio | RACI explícita y commits de cada miembro |
| R7 | Exceso de cuota en planes gratuitos | Baja | Bajo | Uso muy bajo en el MVP; monitorizar paneles |

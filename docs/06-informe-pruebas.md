# 6. Informe de pruebas

Versión evaluada: **v0.5** (commit `4a19981`) · Entorno: https://pisocompartido-tau.vercel.app

## 6.1 Estrategia
| Nivel | Herramienta | Qué cubre | Automatizado |
|---|---|---|---|
| Unitario | Vitest | Lógica de dinero y tareas (`balances.js`) y traducción de errores (`errors.js`) | Sí, en CI |
| End-to-end | Playwright (Chromium, locale es-ES) | Splash, onboarding, idioma, login, validaciones, mostrar contraseña | Sí, en CI |
| Análisis estático | ESLint | `src/` y `tests/` | Sí, en CI |
| Seguridad (RLS) | Manual con 2–3 cuentas | Aislamiento entre pisos, fotos solo editables por su dueño | No |
| Funcional / aceptación | Manual en producción (iPhone en modo app + escritorio) | Historias de usuario | No |

Los casos de prueba se generaron con ayuda de IA (Claude) a partir de los requisitos y se revisaron a mano (ver `08-uso-ia.md`).

## 6.2 Pruebas unitarias — 17/17 ✅
**`tests/balances.test.js`**
| ID | Caso | Resultado esperado | Estado |
|---|---|---|---|
| UT-01 | Gasto de 30 € pagado por A entre 3 | A +20, B −10, C −10 | ✅ |
| UT-02 | Reparto solo entre A y B | A +5, B −5, C 0 | ✅ |
| UT-03 | Varios gastos con decimales | Suma de saldos ≈ 0 (± 0,02) | ✅ |
| UT-04 | Importe 0 | Lanza error | ✅ |
| UT-05 | Liquidación {A:20, B:−10, C:−10} | B→A 10, C→A 10 | ✅ |
| UT-06 | Saldos a 0 | Sin transferencias | ✅ |
| UT-07 | Rotación semana 0 y 1 | Asignación desplazada una posición | ✅ |
| UT-08 | Código de invitación | 6 caracteres sin 0/O/1/I | ✅ |

**`tests/errors.test.js`**
| ID | Caso | Resultado esperado | Estado |
|---|---|---|---|
| UT-09 | "Anonymous sign-ins are disabled" | Mensaje en español que pide el email | ✅ |
| UT-10 | "Invalid login credentials" en ES y EN | "Email o contraseña incorrectos…" / "Wrong email or password…" | ✅ |
| UT-11 | "Codigo no valido" | "Ese código no existe…" | ✅ |
| UT-12 | Error técnico desconocido | Mensaje genérico, nunca el texto técnico | ✅ |
| UT-13 | Validación de email | `ana@gmail.com` ✓, `ana@gmail` ✗, vacío ✗ | ✅ |

**`tests/members.test.js`**
| ID | Caso | Resultado esperado | Estado |
|---|---|---|---|
| UT-14 | Miembro anonimizado `#3` | Se muestra "Compañero 3" | ✅ |
| UT-15 | Miembro activo | Conserva su nombre | ✅ |
| UT-16 | Rotación con un excompañero | Nunca se le asigna una tarea | ✅ |
| UT-17 | Estadísticas del perfil | Suma lo pagado y cuenta los gastos | ✅ |

## 6.3 Pruebas end-to-end — 4/4 ✅ (`e2e/login.spec.js`)
| ID | Caso | Estado |
|---|---|---|
| E2E-01 | Splash → onboarding de 3 pasos → login | ✅ |
| E2E-02 | El onboarding no vuelve a mostrarse tras saltarlo y recargar | ✅ |
| E2E-03 | Cambiar a inglés; pulsar *Sign in* sin email muestra "Enter your email…" | ✅ |
| E2E-04 | El botón del ojo alterna la contraseña entre oculta y visible | ✅ |

## 6.4 Integración continua: historial y defectos detectados
Cada push a `main` ejecuta `.github/workflows/ci.yml` (lint → unitarios → e2e). GitHub notifica por email cada ejecución fallida.

| Ejecución | Cambio | Resultado | Causa / acción |
|---|---|---|---|
| #1 | MVP inicial | ✅ | — |
| #4 | Rediseño visual | ❌ | El e2e no reflejaba la nueva interfaz → test actualizado |
| #5 | Documentación | ❌ | Mismo test pendiente de actualizar |
| #6 | Splash + onboarding | ✅ | E2E reescrito para el nuevo flujo |
| #7 | v0.3 (PWA, cuenta) | ✅ | — |
| #9 | v0.4 (idiomas, fotos) | ❌ | 2 selectores ambiguos: "Cargando" en minúscula y "EN" coincidía con "Siguiente" |
| #10 | Corrección de selectores | ✅ | Selectores exactos (`exact: true`, regex sin mayúsculas) |
| #11 | Docs v0.4 + Node 22 en CI | ✅ | — |

**Lectura:** las 3 ejecuciones fallidas fueron por tests desactualizados tras cambios de interfaz, no por errores de la app. El pipeline cumplió su función: ningún cambio quedó "en verde" sin que los tests reflejaran la interfaz real. Las ejecuciones no listadas no se revisaron una a una; el historial completo está en la pestaña *Actions* del repositorio.

## 6.5 Pruebas manuales en producción
| ID | Historia / requisito | Pasos | Resultado esperado | Estado |
|---|---|---|---|---|
| MP-01 | HU-01 | Crear cuenta | Entra y pide el nombre una vez | ✅ |
| MP-02 | HU-02 | Crear "Primer Piso Prueba" | Aparece con su código | ✅ |
| MP-03 | HU-04 | Gasto "Compra Mercadona" 25 € | Aparece en el ticket, total 25,00 € | ✅ |
| MP-04 | RNF-04 | Abrir como app web en iPhone | Sin barra lateral, cabecera respeta la Dynamic Island | ✅ |
| MP-05 | RF-14 | Ver contraseña con el ojo | El texto se muestra | ✅ (e2e) |
| MP-06 | RNF-04 | Escribir en un campo inferior con el teclado abierto | El campo queda visible sin desplazar a mano | ⏳ |
| MP-07 | RF-15 | Subir foto de perfil | Aparece en cabecera, miembros, transferencias y tareas | ⏳ |
| MP-08 | RF-16 | Cambiar a EN en "Mi cuenta" | Toda la interfaz en inglés y se recuerda al reabrir | ⏳ |
| MP-09 | HU-03 | Segunda cuenta se une con el código | Aparece como miembro, con su foto | ⏳ |
| MP-10 | HU-07 | Con 2 miembros, gasto de A | "B → A" con la mitad del importe | ⏳ |
| MP-11 | RNF-01 | Tercera cuenta sin código abre `/piso/<id>` | No ve datos del piso | ⏳ |
| MP-12 | HU-03 | Código inventado | "Ese código no existe…" | ⏳ |
| MP-13 | HU-08 | 2 tareas con 2 miembros | Cada una asignada a uno distinto | ⏳ |
| MP-14 | RF-20 | Gasto → ⋯ → Editar → cambiar importe | El saldo se recalcula | ⏳ |
| MP-15 | RF-21 | Gasto → ⋯ → Eliminar | Pide confirmación y lo borra | ⏳ |
| MP-16 | RF-22/23 | Tocar la cara de un compañero → tocar su foto | Perfil con estadísticas; foto a pantalla completa | ⏳ |
| MP-17 | RF-24 | Con una cuenta de prueba en un piso de 2, eliminar la cuenta | El otro ve "Compañero N", sus saldos no cambian y el excompañero sale de los turnos | ⏳ |
| MP-18 | RF-24 | Eliminar una cuenta que está sola en un piso | El piso desaparece | ⏳ |

> Completar los ⏳ en la sesión de pruebas con los 3 miembros del equipo.

## 6.6 Defectos encontrados en pruebas manuales
| ID | Descripción | Severidad | Estado |
|---|---|---|---|
| D-01 | `pisocompartido.vercel.app` es de otro proyecto; el nuestro es `-tau` | Media | Documentado |
| D-02 | En modo app (iPhone) aparecía la barra de desplazamiento lateral | Baja | Corregido v0.3 |
| D-03 | El contenido quedaba bajo la hora/Dynamic Island y "Salir" desaparecía al bajar | Media | Corregido v0.3 (cabecera fija + zonas seguras) |
| D-04 | Error de Supabase en inglés ("Anonymous sign-ins are disabled") con la interfaz en español | Media | Corregido v0.4 (validación previa + traducción) |
| D-05 | No se podía ver la contraseña escrita | Baja | Corregido v0.4 |
| D-06 | Con el teclado abierto, el campo inferior quedaba oculto | Media | Corregido v0.4 (pendiente confirmar MP-06) |
| D-07 | Fondo lima ausente en la ilustración del paso 1 del onboarding | Baja | Corregido |

## 6.7 Conclusión
La lógica de dinero está cubierta por tests unitarios y los flujos de entrada por e2e. Todo se ejecuta en cada push. Las pruebas manuales en iPhone detectaron 5 defectos de usabilidad, ya corregidos. Antes del pitch queda completar las pruebas multiusuario, sobre todo **MP-11 (aislamiento entre pisos)**, que valida el requisito de seguridad más importante.

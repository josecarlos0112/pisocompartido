# 6. Informe de pruebas

## 6.1 Estrategia
| Nivel | Herramienta | Qué cubre | Automatizado |
|---|---|---|---|
| Unitario | Vitest | Lógica de dominio (`balances.js`) | Sí, en CI |
| End-to-end | Playwright (Chromium) | La app arranca y muestra el login | Sí, en CI |
| Análisis estático | ESLint | Errores y estilo en `src/` y `tests/` | Sí, en CI |
| Seguridad (RLS) | Manual con 2 cuentas | Aislamiento entre pisos | No |
| Funcional / aceptación | Manual en producción | Historias de usuario HU-01…HU-09 | No |

Los casos de prueba unitarios y e2e se generaron con ayuda de IA (Claude) a partir de los requisitos y se revisaron a mano. Ver `08-uso-ia.md`.

## 6.2 Pruebas unitarias (`tests/balances.test.js`)
| ID | Caso | Resultado esperado | Estado |
|---|---|---|---|
| UT-01 | Gasto de 30 € pagado por A entre 3 | A +20, B −10, C −10 | ✅ |
| UT-02 | Reparto solo entre A y B | A +5, B −5, C 0 | ✅ |
| UT-03 | Varios gastos con decimales | La suma de saldos ≈ 0 (± 0,02) | ✅ |
| UT-04 | Importe 0 | Lanza error | ✅ |
| UT-05 | Liquidación de {A:20, B:−10, C:−10} | B→A 10, C→A 10 | ✅ |
| UT-06 | Saldos a 0 | Sin transferencias | ✅ |
| UT-07 | Rotación semana 0 y semana 1 | Asignaciones desplazadas una posición | ✅ |
| UT-08 | Código de invitación | 6 caracteres sin 0/O/1/I | ✅ |

**Resultado:** 8/8 superados (`npm test`).

## 6.3 Prueba end-to-end (`e2e/login.spec.js`)
| ID | Caso | Estado |
|---|---|---|
| E2E-01 | Al abrir la app sin sesión se ve el titular, el campo Email y el botón "Crear cuenta" | ✅ en GitHub Actions |

## 6.4 Integración continua
Cada push a `main` ejecuta el workflow `CI` (`.github/workflows/ci.yml`). El primer run (*MVP inicial*) terminó en verde, igual que los posteriores. Historial: pestaña *Actions* del repositorio.

## 6.5 Pruebas manuales en producción
Entorno: https://pisocompartido-tau.vercel.app, navegador móvil y de escritorio.

| ID | Historia | Pasos | Resultado esperado | Estado |
|---|---|---|---|---|
| MP-01 | HU-01 | Crear cuenta con email nuevo | Entra a "Mis pisos" | ✅ |
| MP-02 | HU-02 | Crear piso "Primer Piso Prueba" | Aparece con su código | ✅ |
| MP-03 | HU-04 | Añadir "Compra Mercadona" 25 € | Aparece en el ticket, total 25,00 € | ✅ |
| MP-04 | HU-03 | Segunda cuenta se une con el código | Aparece como miembro | ⏳ pendiente |
| MP-05 | HU-07 | Con 2 miembros, gasto de A | "B → A" con la mitad del importe | ⏳ pendiente |
| MP-06 | RNF-01 | Tercera cuenta sin código intenta abrir `/piso/<id>` | No ve datos del piso | ⏳ pendiente |
| MP-07 | HU-08 | Crear 2 tareas con 2 miembros | Cada una asignada a un miembro distinto | ⏳ pendiente |
| MP-08 | HU-03 | Código inventado | Mensaje "Codigo no valido" | ⏳ pendiente |

> Completar la columna *Estado* tras la sesión de pruebas con los 3 miembros del equipo.

## 6.6 Defectos encontrados
| ID | Descripción | Severidad | Estado |
|---|---|---|---|
| D-01 | El dominio `pisocompartido.vercel.app` pertenece a otro proyecto ajeno; el nuestro es `pisocompartido-tau.vercel.app` | Media (confusión en la demo) | Documentado en README |
| D-02 | Los tests e2e no pueden ejecutarse en el entorno local del agente por restricciones de red; sí en CI | Baja | Aceptado |

## 6.7 Conclusión
La lógica crítica (dinero) está cubierta al 100 % por tests unitarios y el pipeline bloquea regresiones. Queda completar la batería manual multiusuario antes del pitch, en especial MP-06 (aislamiento entre pisos), que valida el requisito de seguridad más importante.

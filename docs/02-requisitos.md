# 2. Especificación de requisitos

## 2.1 Requisitos funcionales
| ID | Requisito | Prioridad |
|---|---|---|
| RF-01 | El usuario puede registrarse con email y contraseña | Must |
| RF-02 | El usuario puede iniciar y cerrar sesión | Must |
| RF-03 | El usuario puede crear un piso, que recibe un código de invitación único de 6 caracteres | Must |
| RF-04 | El usuario puede unirse a un piso introduciendo su código y su nombre visible | Must |
| RF-05 | El usuario ve la lista de pisos a los que pertenece | Must |
| RF-06 | Un miembro puede registrar un gasto con concepto, importe, pagador y participantes (por defecto, todos) | Must |
| RF-07 | Un miembro puede borrar un gasto | Should |
| RF-08 | El sistema calcula el saldo neto de cada miembro | Must |
| RF-09 | El sistema propone el mínimo de transferencias para saldar las deudas | Must |
| RF-10 | Un miembro puede crear tareas del piso | Must |
| RF-11 | El sistema asigna las tareas por rotación semanal entre los miembros | Must |
| RF-12 | Un miembro puede marcar una tarea como hecha en la semana actual | Should |
| RF-13 | El usuario puede copiar el código de invitación con un toque | Could |
| RF-14 | El usuario puede mostrar u ocultar la contraseña mientras la escribe | Should |
| RF-15 | El usuario puede subir, cambiar y quitar una foto de perfil, visible para sus compañeros de piso | Could |
| RF-16 | El usuario puede elegir el idioma de la interfaz (español / inglés) y se recuerda | Should |
| RF-17 | El usuario tiene una pantalla de cuenta para cambiar nombre y contraseña y cerrar sesión | Should |
| RF-18 | La primera vez se muestra una presentación (onboarding) de 3 pasos, que se puede volver a ver | Could |
| RF-19 | La app muestra la política de privacidad y los créditos del equipo | Should |
| RF-20 | Un miembro puede editar un gasto (concepto, importe, pagador, participantes) desde un menú de opciones | Must |
| RF-21 | Borrar un gasto pide confirmación | Should |
| RF-22 | Un miembro puede ver el perfil de otro miembro del mismo piso: foto, fecha de entrada, total pagado, saldo y tareas de la semana | Should |
| RF-23 | La foto de un miembro se puede ampliar a pantalla completa | Could |
| RF-24 | El usuario puede eliminar su cuenta tras ver sus saldos pendientes y escribir una palabra de confirmación | Must |

## 2.2 Requisitos no funcionales
| ID | Categoría | Requisito |
|---|---|---|
| RNF-01 | Seguridad | Un usuario solo puede leer y modificar datos de los pisos de los que es miembro (Row Level Security) |
| RNF-02 | Seguridad | Las contraseñas las gestiona el proveedor de autenticación; nunca se guardan en nuestra BD |
| RNF-03 | Seguridad | Toda la comunicación va por HTTPS |
| RNF-04 | Usabilidad | Diseño *mobile-first*; botones de al menos 44 px de alto |
| RNF-05 | Usabilidad | Interfaz íntegramente en español; importes en formato `es-ES` (coma decimal, €) |
| RNF-06 | Rendimiento | Carga inicial < 2 s en 4G; bundle JS < 150 kB gzip |
| RNF-07 | Disponibilidad | Despliegue en plataforma gestionada (Vercel + Supabase) |
| RNF-08 | Mantenibilidad | La lógica de negocio está aislada en funciones puras con tests unitarios |
| RNF-09 | Calidad | Cada push a `main` ejecuta lint y tests automáticamente (CI) |
| RNF-10 | Coste | Funciona dentro de los planes gratuitos de los proveedores |
| RNF-11 | Usabilidad | Los errores se muestran en el idioma del usuario, explicando cómo corregirlos; nunca texto técnico |
| RNF-12 | Usabilidad | Instalable como app web (PWA): respeta muesca/Dynamic Island y zona del gesto de inicio |
| RNF-13 | Usabilidad | Con el teclado abierto, el campo activo queda visible sin desplazar a mano |
| RNF-14 | Accesibilidad | Animaciones desactivadas si el sistema pide "reducir movimiento"; botones ≥ 44 px |
| RNF-15 | Privacidad | Cumplimiento básico RGPD: política visible, datos en la UE, finalidad limitada |

## 2.3 Historias de usuario
| ID | Historia | Criterios de aceptación |
|---|---|---|
| HU-01 | Como **nuevo usuario** quiero crear una cuenta con mi email para empezar a usar la app | Con email válido y contraseña ≥ 6 caracteres entro directamente; si falla veo el motivo |
| HU-02 | Como **organizador del piso** quiero crear un piso y obtener un código para invitar a mis compañeros | Al crear el piso veo su código y entro en él |
| HU-03 | Como **compañero** quiero unirme con el código para no depender de enlaces | Un código correcto me añade al piso; uno incorrecto muestra "Código no válido" |
| HU-04 | Como **miembro** quiero apuntar lo que he pagado en 10 segundos | Concepto + importe + botón; el gasto aparece al instante en el ticket |
| HU-05 | Como **miembro** quiero repartir un gasto solo entre algunos | Puedo seleccionar participantes; si no selecciono ninguno se reparte entre todos |
| HU-06 | Como **miembro** quiero ver de un vistazo si debo o me deben | La tarjeta principal muestra "Te deben", "Debes" o "Estás en paz" con el importe |
| HU-07 | Como **miembro** quiero saber cómo saldar las cuentas con pocas transferencias | Se lista "A → B importe" con el mínimo de movimientos |
| HU-08 | Como **miembro** quiero que las tareas se repartan solas cada semana | Cada lunes cambia el responsable de cada tarea |
| HU-09 | Como **miembro** quiero marcar mi tarea como hecha | El check la tacha durante esa semana |

## 2.4 Casos de uso principales

```mermaid
flowchart LR
  U((Usuario)) --> CU1[Registrarse / Iniciar sesión]
  U --> CU2[Crear piso]
  U --> CU3[Unirse con código]
  M((Miembro)) --> CU4[Registrar gasto]
  M --> CU5[Consultar balance]
  M --> CU6[Ver transferencias para saldar]
  M --> CU7[Gestionar tareas]
  CU4 -. incluye .-> CU5
  CU5 -. incluye .-> CU6
```

### CU-04 Registrar gasto
- **Actor:** miembro del piso.
- **Precondición:** sesión iniciada y pertenencia al piso.
- **Flujo principal:** 1) pulsa *+ Gasto*; 2) introduce concepto e importe; 3) elige pagador (por defecto, él); 4) opcionalmente selecciona participantes; 5) pulsa *Añadir gasto*; 6) el sistema guarda y recalcula saldos.
- **Flujos alternativos:** importe ≤ 0 o concepto vacío → mensaje de error, no se guarda.
- **Postcondición:** el gasto aparece en el historial y el balance se actualiza.

### CU-06 Ver transferencias para saldar
- **Flujo:** el sistema calcula saldos netos → separa deudores y acreedores → empareja de mayor a menor deuda → devuelve la lista de transferencias.
- **Postcondición:** la suma de transferencias cuadra todos los saldos a 0.

## 2.5 Regla de negocio: eliminación de cuenta
| Caso | Comportamiento | Motivo |
|---|---|---|
| Piso con más miembros | La plaza se anonimiza como **"Compañero N"** (N = orden de entrada). Se borran el nombre, la foto y el vínculo con la cuenta. Sus gastos se conservan | Si se borraran sus gastos, los saldos de los demás dejarían de cuadrar |
| Piso donde era el único miembro | El piso se elimina con todos sus datos | No queda nadie a quien afecte |
| Tareas | El excompañero sale de la rotación | No puede hacer tareas |
| Saldos pendientes | Se avisa antes de borrar, con el importe por piso | Facilitar que se salden antes |
| Cuenta, email y foto | Se eliminan de forma definitiva | RGPD, derecho de supresión |

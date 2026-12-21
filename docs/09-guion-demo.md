# 9. Entorno de demostración y cuentas de prueba

**App:** https://pisocompartido-tau.vercel.app

## 9.1 Cuentas de prueba
Contraseña de todas: **`Piso2026!`** (datos ficticios, solo para evaluación).

| Cuenta | Nombre | Situación | Uso |
|---|---|---|---|
| `ana@pisocompartido.app` | Ana | Piso "Ponzano 14 (demo)", con foto; tiene saldo a favor | Recorrido principal: balance, gastos, perfiles |
| `beto@pisocompartido.app` | Beto | Mismo piso, con foto | Comprobar cómo cambia su saldo cuando Ana apunta un gasto |
| `carla@pisocompartido.app` | Carla | Mismo piso, sin foto | Avatar por defecto con iniciales |
| `dani@pisocompartido.app` | Dani | Sin piso | Crear un piso o unirse con código |
| `borrar@pisocompartido.app` | Xavi | Mismo piso | Prueba de *Eliminar cuenta* (MP-17); puede haberse usado ya |

**Código del piso de demostración:** `PZN4K7`

Estado inicial: 5 gastos (Mercadona, luz, internet, basura y una cena solo entre Ana, Beto y Xavi) y 4 tareas en rotación.

## 9.2 Recorrido de la demostración (3 minutos)
| Paso | Cuenta | Acción | Funcionalidad que muestra |
|---|---|---|---|
| 1 | Ana | Abrir el piso → **Balance** | Saldo propio y transferencias mínimas (RF-08, RF-09) |
| 2 | Ana | **+ Gasto** → "Pizzas" · 30 € → Añadir | Registro de gasto y recálculo inmediato (RF-06) |
| 3 | Beto | Refrescar → Balance | Datos compartidos entre miembros del piso |
| 4 | Ana | Gastos → **⋯** → Editar → 36 € → Guardar | Edición de gastos (RF-20) |
| 5 | Ana | Tocar la cara de Beto → tocar su foto | Perfil de miembro y foto ampliada (RF-22, RF-23) |
| 6 | Ana | **Tareas** | Rotación semanal de tareas (RF-11) |
| 7 (opcional) | Dani | *Unirme con código* → `PZN4K7` | Unirse a un piso por código (RF-04) |

Si no hay conexión, las diapositivas 7–8 de la presentación muestran estas funcionalidades en GIF.

## 9.3 Creación de los datos de prueba
Las cuentas y el piso se crearon con un script SQL ejecutado en el SQL Editor de Supabase (`supabase/seed-demo.sql`). Para restablecerlos se borran antes esas cuentas en *Authentication → Users*; al borrarlas, la base de datos aplica la misma regla de anonimización que la app.

## 9.4 GIFs de funcionalidades
Están en `docs/media/` (interfaz en español) y `docs/media/en/` (interfaz en inglés), en GIF y MP4 al 60 % de velocidad. Se grabaron con datos ficticios en **modo demo** (`VITE_DEMO=1`), sin acceder a la base de datos real (ver `scripts/demo/README.md`).

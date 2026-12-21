# 9. Guion de la demo y cuentas de prueba

**App:** https://pisocompartido-tau.vercel.app (ojo: con **-tau**; sin eso es otro proyecto)

## 9.1 Cuentas de prueba
Contraseña de todas: **`Piso2026!`** (solo para la demo; son datos ficticios).

| Cuenta | Nombre | Situación | Para qué sirve |
|---|---|---|---|
| `ana@pisocompartido.app` | Ana | Piso "Ponzano 14 (demo)", con foto, **le deben dinero** | Móvil principal de la demo: balance, gastos, perfiles |
| `beto@pisocompartido.app` | Beto | Mismo piso, con foto | Segundo móvil: ver cómo cambia su saldo cuando Ana apunta |
| `carla@pisocompartido.app` | Carla | Mismo piso, sin foto (salen iniciales) | Mostrar el avatar por defecto |
| `dani@pisocompartido.app` | Dani | **Sin piso** | Demo de *crear piso* o de *unirse con código* |
| `borrar@pisocompartido.app` | Xavi | Mismo piso, con una cena pagada | **Solo** para enseñar *Eliminar cuenta* (queda como "Compañero 4"). No se puede deshacer |

**Código del piso de demo:** `PZN4K7`

Estado inicial del piso: 5 gastos (Mercadona, luz, internet, basura y una cena solo entre Ana, Beto y Xavi) y 4 tareas en rotación.

## 9.2 Antes de presentar (la noche anterior)
1. En el **móvil A**: abrir la app, *Compartir → Añadir a pantalla de inicio*, entrar con **Ana**.
2. En el **móvil B**: igual, con **Beto**.
3. Comprobar que ambos ven "Ponzano 14 (demo)".
4. Tener abierta la presentación en las diapositivas 7–8 (*La app en 4 gestos*), que son el **plan B** si falla la red.
5. Modo No molestar y brillo al máximo en los dos móviles.

## 9.3 Guion (3 minutos)
| Seg. | Quién | Móvil | Acción | Qué decir |
|---|---|---|---|---|
| 0–20 | Mohamed | A (Ana) | Abrir el piso → **Balance** | “A Ana le deben dinero; aquí ve cuánto y quién se lo debe.” |
| 20–60 | Mohamed | A | **+ Gasto** → “Pizzas” · 30 € → Añadir → Balance | “Apuntar un gasto lleva 10 segundos y el saldo se recalcula al momento.” |
| 60–80 | Mohamed | B (Beto) | Refrescar → Balance | “En el móvil de Beto ya aparece lo que debe.” |
| 80–110 | Mohamed | A | Gastos → **⋯** en “Pizzas” → Editar → 36 € → Guardar | “Si te equivocas, se edita y todo cuadra solo.” |
| 110–140 | Mohamed | A | Tocar la cara de Beto → tocar su foto | “Perfil de cada compañero: lo que ha pagado, su saldo y sus tareas.” |
| 140–170 | Mohamed | A | **Tareas** | “Los turnos rotan solos cada lunes.” |
| 170–180 | Mohamed | — | Volver a la presentación | — |

**Opcional, si sobra tiempo:** con **Dani** → *Unirme con código* → `PZN4K7` → aparece en el piso de Ana al refrescar.

## 9.4 Si algo falla
| Problema | Qué hacer |
|---|---|
| Sin red / la app no carga | Pasar a las diapositivas **7–8** (los GIFs ya muestran todo) |
| Sesión cerrada | Entrar con la cuenta de la tabla 9.1 |
| Datos “gastados” tras ensayar | Pedir que se vuelva a lanzar el script de datos (ver 9.5) o borrar los gastos de prueba con **⋯ → Eliminar** |

## 9.5 Cómo se crearon
Las cuentas y el piso se crearon con un script SQL en el SQL Editor de Supabase (`supabase/seed-demo.sql`). Para volver a empezar desde cero hay que borrar antes esas cuentas en *Authentication → Users*; al borrarlas, la base de datos aplica la misma regla de anonimización que la app.

## 9.6 GIFs para la presentación
Están en `docs/media/` (GIF y MP4, al 60 % de velocidad para poder explicarlos). Se grabaron con datos ficticios en **modo demo** (`VITE_DEMO=1`), sin tocar la base de datos real (ver `scripts/demo/README.md`).

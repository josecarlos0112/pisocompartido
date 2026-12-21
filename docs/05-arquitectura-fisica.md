# 5. Arquitectura física

## 5.1 Stack tecnológico
| Capa | Tecnología | Versión | Motivo de la elección |
|---|---|---|---|
| Frontend | React | 18 | Estándar del sector; el equipo puede aprenderlo rápido |
| Build | Vite | 5 | Arranque y build en segundos |
| Enrutado | React Router | 6 | Rutas `/`, `/piso/:id` |
| Backend | Supabase (BaaS) | — | Auth + PostgreSQL + API sin mantener servidor |
| Base de datos | PostgreSQL | 15+ (gestionado) | Relacional, integridad referencial, RLS nativo |
| Hosting | Vercel | — | CDN global, HTTPS, despliegue automático desde GitHub |
| CI | GitHub Actions | — | Lint + tests en cada push |
| Tests | Vitest · Playwright | 2 · 1.47 | Unitarios y end-to-end |
| Calidad | ESLint | 9 | Estilo y errores comunes |

**Alternativa descartada:** Laravel + MySQL en un VPS. Es lo que mejor conoce parte del equipo, pero exige montar y asegurar un servidor, lo cual no cabía en 4 días.

## 5.2 Infraestructura y despliegue
```mermaid
flowchart LR
  Dev[Desarrolladores] -- git push --> GH[GitHub<br/>josecarlos0112/pisocompartido]
  GH -- webhook --> GA[GitHub Actions<br/>lint · unit · e2e]
  GH -- integración --> V[Vercel<br/>build Vite]
  V --> CDN[CDN global de Vercel<br/>HTTPS]
  User[Usuario móvil] -- HTTPS --> CDN
  User -- HTTPS + JWT --> SB[Supabase<br/>West EU · Irlanda]
  SB --> PG[(PostgreSQL)]
```

| Elemento | Ubicación / valor |
|---|---|
| URL de producción | https://pisocompartido-tau.vercel.app |
| Repositorio | https://github.com/josecarlos0112/pisocompartido |
| Proyecto Supabase | región West EU (Irlanda), plan gratuito |
| Rama de producción | `main` (cada push despliega) |
| Previsualizaciones | Vercel genera una URL por rama/PR |

**Pipeline DevOps mínimo:**
1. Push o Pull Request a GitHub.
2. GitHub Actions: `npm ci` → `npm run lint` → `npm test` → `npm run test:e2e`.
3. Vercel construye (`vite build`) y publica la versión nueva.
4. Si el CI falla, el PR se ve en rojo y no se debe fusionar.

## 5.3 Base de datos
Esquema en `supabase/schema.sql`.

| Tabla | Campos clave | Restricciones |
|---|---|---|
| `flats` | id, name, invite_code, created_by | `invite_code` único |
| `members` | id, flat_id, user_id, display_name | único (flat_id, user_id); borrado en cascada |
| `expenses` | id, flat_id, description, amount, paid_by, split_between | `amount > 0`, `numeric(10,2)` |
| `chores` | id, flat_id, title, done_week | borrado en cascada con el piso |

Además, `members.avatar_url` guarda la URL pública de la foto de perfil, y el bucket de Storage `avatars` guarda las imágenes en la ruta `<user_id>/avatar.jpg`. El cliente las recorta a 320×320 px en JPEG antes de subirlas.

`members.joined_at` y `members.left_at` registran cuándo entra y sale cada miembro. La función `delete_account()` aplica la regla de negocio de la sección 2.5 del documento de requisitos en una sola transacción.

Se usa `numeric(10,2)` para importes (no `float`) para evitar errores de coma flotante.

## 5.4 Seguridad
| Amenaza | Control |
|---|---|
| Acceso a datos de otro piso | **Row Level Security** en las 4 tablas; la función `is_member(flat_id)` se evalúa en cada consulta |
| Descubrir pisos por fuerza bruta | La tabla `flats` no es listable; unirse solo es posible vía `join_flat`, que exige el código exacto (32⁶ ≈ 10⁹ combinaciones) |
| Suplantación al unirse | `join_flat` inserta siempre `auth.uid()`; el cliente no puede elegir el usuario |
| Robo de credenciales | Contraseñas gestionadas por Supabase Auth (hash); sesión con JWT |
| Exposición de claves | En el cliente solo va la *anon key*, pública por diseño; la `service_role` nunca sale del panel |
| Tráfico interceptado | HTTPS forzado en Vercel y Supabase |
| Subir o borrar la foto de otro usuario | Políticas de Storage: solo se puede escribir en la carpeta cuyo nombre es el propio `auth.uid()` |
| Cambiar el nombre de otro miembro | Política `members_update_own`: solo se actualiza la fila propia |
| Borrar la cuenta de otro usuario | `delete_account()` es `security definer` pero actúa solo sobre `auth.uid()`; solo pueden ejecutarla usuarios autenticados |
| Pérdida de integridad al borrar un usuario | Las claves foráneas a `auth.users` usan `on delete set null`; `members` conserva la fila anonimizada (`left_at`) |
| Importes inválidos | Validación en cliente y `CHECK (amount > 0)` en BD |

Limitación conocida del MVP: la confirmación de email está desactivada para agilizar la demo. En producción real se activaría.

## 5.5 Escalabilidad y rendimiento
- **Frontend estático** servido desde CDN: escala sin intervención.
- **Bundle:** ~117 kB gzip, carga rápida en 4G.
- **BD:** las consultas filtran siempre por `flat_id`; con muchos pisos se añadirían índices en `members(flat_id, user_id)` y `expenses(flat_id)`.
- **Cálculo de saldos en cliente:** O(g·p) con g gastos y p participantes, trivial a escala de un piso. Si un piso tuviera miles de gastos, se movería a una vista o función SQL.
- **Límites del plan gratuito:** suficientes para cientos de usuarios activos; al crecer se pasa a los planes de pago sin cambiar la arquitectura.

## 5.6 Cliente: PWA, idiomas y experiencia móvil
| Aspecto | Implementación |
|---|---|
| App instalable | `manifest.webmanifest`, iconos 180/192/512 px y metaetiquetas de Apple para "Añadir a pantalla de inicio" |
| Zonas seguras | `viewport-fit=cover` y `env(safe-area-inset-*)` en la cabecera fija y la barra inferior |
| Teclado móvil | `visualViewport` calcula la altura del teclado (`--kb`); al enfocar un campo se centra en pantalla |
| Idiomas | Diccionario ES/EN propio (`src/lib/i18n.jsx`) con contexto de React; idioma inicial según el navegador y guardado en `localStorage` |
| Errores | `src/lib/errors.js` valida antes de enviar y traduce los errores de Supabase/red a mensajes accionables |
| Movimiento | Animaciones CSS desactivadas con `prefers-reduced-motion` |

## 5.7 Decisiones de tecnología y alternativas evaluadas
Criterios, por orden de peso: **plazo** (4 días), **seguridad**, **coste**, **experiencia del equipo** y **escalabilidad**. Puntuación de 1 (malo) a 3 (bueno).

### Backend y base de datos
| Opción | Plazo | Seguridad | Coste | Experiencia | Escala | Total |
|---|---|---|---|---|---|---|
| **Supabase (PostgreSQL + Auth + API + RLS)** ✅ | 3 | 3 | 3 | 2 | 3 | **14** |
| Laravel + MySQL en VPS/EC2 | 1 | 2 | 2 | 3 | 2 | 10 |
| AWS nativo (Cognito + API Gateway + Lambda + RDS) | 1 | 3 | 2 | 2 | 3 | 11 |
| Firebase (Firestore) | 3 | 2 | 3 | 1 | 3 | 12 |

**Conclusión:** Supabase da autenticación, API y seguridad por fila ya hechas sobre PostgreSQL estándar (SQL relacional, no NoSQL como Firebase). Laravel y AWS los conocemos del trabajo, pero exigen montar y asegurar servidor, API y login a mano, lo que no cabía en 4 días. AWS se mantiene como destino para la fase B2B (doc 10).

### Hosting del frontend
| Opción | Plazo | Seguridad | Coste | Experiencia | Escala | Total |
|---|---|---|---|---|---|---|
| **Vercel** ✅ | 3 | 3 | 3 | 2 | 3 | **14** |
| AWS S3 + CloudFront / Amplify | 2 | 3 | 2 | 3 | 3 | 13 |
| Netlify | 3 | 3 | 3 | 1 | 3 | 13 |
| Servidor propio (EC2 + Nginx) | 1 | 2 | 2 | 3 | 2 | 10 |

**Conclusión:** Vercel despliega solo en cada push, crea una URL de previsualización por rama y da HTTPS sin configurar. S3 + CloudFront sería equivalente pero con más configuración (certificados, invalidaciones, pipeline propio).

### Frontend
| Opción | Motivo |
|---|---|
| **React + Vite** ✅ | Estándar del sector, gran ecosistema, build en segundos; encaja con la PWA |
| Blade (Laravel) | Ligado a un backend propio que descartamos |
| App nativa (Swift/Kotlin) | Dos bases de código y tiendas de apps: fuera de plazo |

### Pruebas y CI
| Opción | Motivo |
|---|---|
| **Vitest + Playwright + GitHub Actions** ✅ | Vitest comparte configuración con Vite; Playwright prueba en un navegador real; Actions está integrado en el repo y es gratuito |
| Jest + Cypress | Equivalentes, pero más configuración con Vite |
| Jenkins / GitLab CI | Requieren servidor propio o mover el repositorio |

### Resumen
Las tecnologías se eligieron por plazo y seguridad. Laravel y AWS eran conocidos por el equipo, pero exigían montar servidor, API y autenticación a mano, algo inviable en 4 días. Supabase aporta PostgreSQL con seguridad por fila y Vercel el despliegue continuo, ambos sin coste. Al ser Supabase software libre sobre PostgreSQL, puede trasladarse a AWS cuando sea necesario sin reescribir la aplicación.

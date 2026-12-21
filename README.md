# 🏠 PisoCompartido

App web para gestionar los **gastos y tareas de un piso compartido**: quién ha pagado qué, quién debe a quién (con el mínimo de transferencias) y turnos de limpieza que rotan solos cada semana.

**Demo:** https://pisocompartido-tau.vercel.app

Capstone Project · Checkpoint 3 · Ingeniería Informática UAX 2026/27
Equipo: José Carlos Zorrilla · Dmitry Kravets · Jorge Romojaro · Mohamed ElGhali Sabil

## Stack
| Capa | Tecnología |
|---|---|
| Frontend | React 18 + Vite |
| Backend / BD | Supabase (PostgreSQL + Auth + Row Level Security) |
| Despliegue | Vercel |
| CI | GitHub Actions (lint + tests unitarios + e2e) |
| Tests | Vitest (unitarios), Playwright (e2e) |

## Arrancar en local
1. `npm install`
2. Copia `.env.example` a `.env` y pon la URL y la anon key de Supabase.
3. En Supabase → SQL Editor, ejecuta `supabase/schema.sql`.
4. En Supabase → Authentication → Providers → Email, desactiva "Confirm email" (para la demo).
5. `npm run dev` → http://localhost:5173

## Scripts
- `npm test` → tests unitarios de la lógica de reparto
- `npm run test:e2e` → test de navegador
- `npm run lint` → ESLint

## Estructura
```
src/lib/balances.js   lógica de negocio pura (saldos, liquidación, rotación)
src/pages/            Login, Home (crear/unirse a piso), Flat (gastos, balance, tareas)
supabase/schema.sql   tablas + políticas RLS
tests/  e2e/          pruebas
docs/                 documentación del capstone
docs/en/              capstone documentation (English)
```

## Flujo de trabajo
Rama `main` protegida → cada uno trabaja en `feature/<tarea>` → Pull Request → CI en verde → merge.

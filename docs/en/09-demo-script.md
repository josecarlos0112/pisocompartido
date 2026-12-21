# 9. Demo environment and test accounts

**App:** https://pisocompartido-tau.vercel.app

## 9.1 Test accounts
Password for all: **`Piso2026!`** (fictitious data, for evaluation only).

| Account | Name | Situation | Use |
|---|---|---|---|
| `ana@pisocompartido.app` | Ana | Flat "Ponzano 14 (demo)", with photo; is owed money | Main walkthrough: balance, expenses, profiles |
| `beto@pisocompartido.app` | Beto | Same flat, with photo | See his balance change when Ana logs an expense |
| `carla@pisocompartido.app` | Carla | Same flat, no photo | Default avatar with initials |
| `dani@pisocompartido.app` | Dani | No flat | Create a flat or join with a code |
| `borrar@pisocompartido.app` | Xavi | Same flat | *Delete account* test (MP-17); may already have been used |

**Demo flat code:** `PZN4K7`

Initial state: 5 expenses (groceries, power, internet, rubbish bags and a dinner only between Ana, Beto and Xavi) and 4 rotating chores. To view the app in English: *My account → Language*.

## 9.2 Demo walkthrough (3 minutes)
| Step | Account | Action | Feature shown |
|---|---|---|---|
| 1 | Ana | Open the flat → **Balance** | Own balance and minimum transfers (FR-08, FR-09) |
| 2 | Ana | **+ Expense** → "Pizzas" · €30 → Add | Logging an expense and instant recalculation (FR-06) |
| 3 | Beto | Refresh → Balance | Data shared between flat members |
| 4 | Ana | Expenses → **⋯** → Edit → €36 → Save | Editing expenses (FR-20) |
| 5 | Ana | Tap Beto’s face → tap his photo | Member profile and enlarged photo (FR-22, FR-23) |
| 6 | Ana | **Chores** | Weekly chore rotation (FR-11) |
| 7 (optional) | Dani | *Join with code* → `PZN4K7` | Joining a flat by code (FR-04) |

Without a connection, slides 7–8 of the presentation show these features as GIFs.

## 9.3 How the test data was created
The accounts and flat were created with a SQL script run in the Supabase SQL Editor (`supabase/seed-demo.sql`). To reset them, first delete those accounts in *Authentication → Users*; when they are deleted, the database applies the same anonymisation rule as the app.

## 9.4 Feature GIFs
They live in `docs/media/` (Spanish UI) and `docs/media/en/` (English UI), as GIF and MP4 at 60% speed. They were recorded with fictitious data in **demo mode** (`VITE_DEMO=1`), without touching the real database (see `scripts/demo/README.md`).

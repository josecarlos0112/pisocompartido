# 9. Demo script and test accounts

**App:** https://pisocompartido-tau.vercel.app (careful: with **-tau**; without it, it's another project)

## 9.1 Test accounts
Password for all: **`Piso2026!`** (demo only; fictitious data).

| Account | Name | Situation | Used for |
|---|---|---|---|
| `ana@pisocompartido.app` | Ana | Flat "Ponzano 14 (demo)", with photo, **is owed money** | Main demo phone: balance, expenses, profiles |
| `beto@pisocompartido.app` | Beto | Same flat, with photo | Second phone: see his balance change when Ana logs an expense |
| `carla@pisocompartido.app` | Carla | Same flat, no photo (initials shown) | Show the default avatar |
| `dani@pisocompartido.app` | Dani | **No flat** | Demo of *create flat* or *join with code* |
| `borrar@pisocompartido.app` | Xavi | Same flat, with a dinner he paid | **Only** to show *Delete account* (becomes "Flatmate 4"). Can't be undone |

**Demo flat code:** `PZN4K7`

Initial flat state: 5 expenses (groceries, power, internet, rubbish bags and a dinner only between Ana, Beto and Xavi) and 4 rotating chores.

Tip: to present in English, switch each phone to **EN** in *My account → Language* beforehand.

## 9.2 Before presenting (the night before)
1. On **phone A**: open the app, *Share → Add to Home Screen*, sign in as **Ana**.
2. On **phone B**: same, as **Beto**.
3. Check both see "Ponzano 14 (demo)".
4. Keep the deck open on the *The app in 4 gestures* slides, which are **plan B** if the network fails.
5. Do Not Disturb and maximum brightness on both phones.

## 9.3 Script (3 minutes)
| Sec. | Who | Phone | Action | What to say |
|---|---|---|---|---|
| 0–20 | Mohamed | A (Ana) | Open the flat → **Balance** | “Ana is owed money; here she sees how much and who owes it.” |
| 20–60 | Mohamed | A | **+ Expense** → “Pizzas” · €30 → Add → Balance | “Logging an expense takes 10 seconds and the balance updates instantly.” |
| 60–80 | Mohamed | B (Beto) | Refresh → Balance | “On Beto’s phone, what he owes already shows.” |
| 80–110 | Mohamed | A | Expenses → **⋯** on “Pizzas” → Edit → €36 → Save | “If you make a mistake, you edit it and everything adds up again.” |
| 110–140 | Mohamed | A | Tap Beto’s face → tap his photo | “Each flatmate’s profile: what they’ve paid, their balance and their chores.” |
| 140–170 | Mohamed | A | **Chores** | “The rota rotates by itself every Monday.” |
| 170–180 | Mohamed | — | Back to the deck | — |

**Optional, if there’s time:** with **Dani** → *Join with code* → `PZN4K7` → appears in Ana’s flat after refreshing.

## 9.4 If something fails
| Problem | What to do |
|---|---|
| No network / app won’t load | Go to the GIF slides (they already show everything) |
| Logged out | Sign in with the account from table 9.1 |
| Data “used up” after rehearsing | Ask for the data script to be run again (see 9.5) or delete test expenses with **⋯ → Delete** |

## 9.5 How they were created
The accounts and flat were created with a SQL script in the Supabase SQL Editor (`supabase/seed-demo.sql`). To start over, first delete those accounts in *Authentication → Users*; when they’re deleted, the database applies the same anonymisation rule as the app.

## 9.6 GIFs for the presentation
They live in `docs/media/` (Spanish UI) and `docs/media/en/` (English UI), as GIF at 60% speed so they can be explained. They were recorded with fictitious data in **demo mode** (`VITE_DEMO=1`), without touching the real database (see `scripts/demo/README.md`).

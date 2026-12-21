# 5. Physical architecture

## 5.1 Technology stack
| Layer | Technology | Version | Why |
|---|---|---|---|
| Frontend | React | 18 | Industry standard; quick for the team to learn |
| Build | Vite | 5 | Start-up and build in seconds |
| Routing | React Router | 6 | Routes `/`, `/piso/:id` |
| Backend | Supabase (BaaS) | — | Auth + PostgreSQL + API without running a server |
| Database | PostgreSQL | 15+ (managed) | Relational, referential integrity, native RLS |
| Hosting | Vercel | — | Global CDN, HTTPS, automatic deploys from GitHub |
| CI | GitHub Actions | — | Lint + tests on every push |
| Tests | Vitest · Playwright | 2 · 1.47 | Unit and end-to-end |
| Quality | ESLint | 9 | Style and common bugs |

**Rejected alternative:** Laravel + MySQL on a VPS. Part of the team knows it best, but it requires setting up and securing a server, which didn't fit in 4 days.

## 5.2 Infrastructure and deployment
```mermaid
flowchart LR
  Dev[Developers] -- git push --> GH[GitHub<br/>josecarlos0112/pisocompartido]
  GH -- webhook --> GA[GitHub Actions<br/>lint · unit · e2e]
  GH -- integration --> V[Vercel<br/>Vite build]
  V --> CDN[Vercel global CDN<br/>HTTPS]
  User[Mobile user] -- HTTPS --> CDN
  User -- HTTPS + JWT --> SB[Supabase<br/>West EU · Ireland]
  SB --> PG[(PostgreSQL)]
```

| Element | Location / value |
|---|---|
| Production URL | https://pisocompartido-tau.vercel.app |
| Repository | https://github.com/josecarlos0112/pisocompartido |
| Supabase project | West EU region (Ireland), free tier |
| Production branch | `main` (every push deploys) |
| Previews | Vercel creates a URL per branch/PR |

**Minimal DevOps pipeline:**
1. Push or Pull Request to GitHub.
2. GitHub Actions: `npm ci` → `npm run lint` → `npm test` → `npm run test:e2e`.
3. Vercel builds (`vite build`) and publishes the new version.
4. If CI fails, the PR shows red and must not be merged.

## 5.3 Database
Schema in `supabase/schema.sql`.

| Table | Key fields | Constraints |
|---|---|---|
| `flats` | id, name, invite_code, created_by | unique `invite_code` |
| `members` | id, flat_id, user_id, display_name | unique (flat_id, user_id); cascade delete |
| `expenses` | id, flat_id, description, amount, paid_by, split_between | `amount > 0`, `numeric(10,2)` |
| `chores` | id, flat_id, title, done_week | cascade delete with the flat |

Also, `members.avatar_url` stores the public URL of the profile photo, and the `avatars` Storage bucket keeps images at `<user_id>/avatar.jpg`. The client crops them to a square JPEG before uploading.

`members.joined_at` and `members.left_at` record when each member joins and leaves. The `delete_account()` function applies the business rule in section 2.5 of the requirements document in a single transaction.

`numeric(10,2)` is used for amounts (not `float`) to avoid floating-point errors.

## 5.4 Security
| Threat | Control |
|---|---|
| Access to another flat's data | **Row Level Security** on all 4 tables; `is_member(flat_id)` is evaluated on every query |
| Brute-forcing flats | The `flats` table can't be listed; joining is only possible through `join_flat`, which needs the exact code (32⁶ ≈ 10⁹ combinations) |
| Impersonation when joining | `join_flat` always inserts `auth.uid()`; the client can't choose the user |
| Credential theft | Passwords handled (hashed) by Supabase Auth; JWT session |
| Key exposure | Only the *anon key*, public by design, ships in the client; `service_role` never leaves the dashboard |
| Intercepted traffic | HTTPS enforced on Vercel and Supabase |
| Uploading or deleting another user's photo | Storage policies: you can only write to the folder named after your own `auth.uid()` |
| Renaming another member | `members_update_own` policy: you can only update your own row |
| Deleting another user's account | `delete_account()` is `security definer` but only acts on `auth.uid()`; only authenticated users can run it |
| Integrity loss when a user is deleted | Foreign keys to `auth.users` use `on delete set null`; `members` keeps the anonymised row (`left_at`) |
| Invalid amounts | Client validation and `CHECK (amount > 0)` in the DB |

Known MVP limitation: email confirmation is disabled to speed up the demo. It would be turned on for real production.

## 5.5 Scalability and performance
- **Static frontend** served from a CDN: scales with no intervention.
- **Bundle:** ~117 kB gzip, fast on 4G.
- **DB:** queries always filter by `flat_id`; with many flats, indexes on `members(flat_id, user_id)` and `expenses(flat_id)` would be added.
- **Client-side balances:** O(e·p) for e expenses and p participants, trivial at flat scale. A flat with thousands of expenses would move it to a SQL view or function.
- **Free-tier limits:** enough for hundreds of active users; growth means paid tiers without changing the architecture.

## 5.6 Client: PWA, languages and mobile experience
| Aspect | Implementation |
|---|---|
| Installable app | `manifest.webmanifest`, 180/192/512 px icons and Apple meta tags for "Add to Home Screen" |
| Safe areas | `viewport-fit=cover` and `env(safe-area-inset-*)` on the fixed header and bottom bar |
| Mobile keyboard | `visualViewport` computes the keyboard height (`--kb`); a focused field is centred on screen |
| Languages | Custom ES/EN dictionary (`src/lib/i18n.jsx`) with a React context; initial language from the browser, saved in `localStorage` |
| Errors | `src/lib/errors.js` validates before sending and maps Supabase/network errors to actionable messages |
| Motion | CSS animations disabled with `prefers-reduced-motion` |

## 5.7 Technology decisions and alternatives evaluated
Criteria, by weight: **deadline** (4 days), **security**, **cost**, **team experience** and **scalability**. Score from 1 (poor) to 3 (good).

### Backend and database
| Option | Deadline | Security | Cost | Experience | Scale | Total |
|---|---|---|---|---|---|---|
| **Supabase (PostgreSQL + Auth + API + RLS)** ✅ | 3 | 3 | 3 | 2 | 3 | **14** |
| Laravel + MySQL on a VPS/EC2 | 1 | 2 | 2 | 3 | 2 | 10 |
| Native AWS (Cognito + API Gateway + Lambda + RDS) | 1 | 3 | 2 | 2 | 3 | 11 |
| Firebase (Firestore) | 3 | 2 | 3 | 1 | 3 | 12 |

**Conclusion:** Supabase provides authentication, API and row-level security out of the box on standard PostgreSQL (relational SQL, not NoSQL like Firebase). We know Laravel and AWS from work, but they require building and securing the server, API and login by hand, which didn't fit in 4 days. AWS remains the target for the B2B phase (doc 10).

### Frontend hosting
| Option | Deadline | Security | Cost | Experience | Scale | Total |
|---|---|---|---|---|---|---|
| **Vercel** ✅ | 3 | 3 | 3 | 2 | 3 | **14** |
| AWS S3 + CloudFront / Amplify | 2 | 3 | 2 | 3 | 3 | 13 |
| Netlify | 3 | 3 | 3 | 1 | 3 | 13 |
| Own server (EC2 + Nginx) | 1 | 2 | 2 | 3 | 2 | 10 |

**Conclusion:** Vercel deploys on every push, creates a preview URL per branch and gives HTTPS with no setup. S3 + CloudFront would be equivalent but needs more configuration (certificates, invalidations, our own pipeline).

### Frontend
| Option | Reason |
|---|---|
| **React + Vite** ✅ | Industry standard, large ecosystem, builds in seconds; fits the PWA |
| Blade (Laravel) | Tied to our own backend, which we ruled out |
| Native app (Swift/Kotlin) | Two codebases and app stores: out of scope for the deadline |

### Testing and CI
| Option | Reason |
|---|---|
| **Vitest + Playwright + GitHub Actions** ✅ | Vitest shares Vite's config; Playwright tests in a real browser; Actions is built into the repo and free |
| Jest + Cypress | Equivalent, but more setup with Vite |
| Jenkins / GitLab CI | Need their own server or moving the repository |

### Summary
Technologies were chosen on deadline and security. The team knew Laravel and AWS, but they required building the server, API and authentication by hand, which was not feasible in 4 days. Supabase provides PostgreSQL with row-level security and Vercel provides continuous deployment, both at no cost. Since Supabase is open source on PostgreSQL, it can be moved to AWS when needed without rewriting the application.

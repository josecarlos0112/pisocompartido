# 10. Final architecture and implementation plan

## 10.1 Principle
The MVP architecture is not rebuilt: **new pieces are added around today's core** (React + Supabase with RLS + Vercel). Everything marked *new* doesn't exist yet.

## 10.2 Target architecture
```mermaid
flowchart LR
  subgraph Client
    PWA[React PWA<br/>current]
    NAT[iOS / Android app<br/>Capacitor · new]
    PUSH[Push notifications · new]
  end
  subgraph Supabase
    AUTH[Auth<br/>+ Google / Apple · new]
    DB[(PostgreSQL + RLS)]
    RT[Realtime · new]
    CRON[Cron · new<br/>recurring and reminders]
    EF[Edge Functions · new<br/>server logic]
    ST[Storage<br/>photos and receipts]
  end
  subgraph External
    IA[AI receipt reading · new]
    PAY[Bizum / Redsys · new]
    STR[Stripe · Premium · new]
    OBS[Sentry · new]
  end
  PWA & NAT --> AUTH & DB & RT
  EF --> IA & PAY & STR
  PWA & NAT --> EF
  CRON --> EF --> PUSH
  PWA & NAT -.errors.-> OBS
```

| New piece | Purpose | Why this way |
|---|---|---|
| Edge Functions | Payments, AI and sending notifications | Secret keys stay on the server, never on the phone |
| Realtime | Balances update instantly on every phone | Included in Supabase |
| Cron | Recurring expenses (rent) and weekly reminders | No server of our own |
| Native app (Capacitor) | App Store / Google Play presence and iOS push | Reuses the same React code |
| Google / Apple sign-in | Log in without a password | Less friction at sign-up |
| AI receipts | Photo of receipt → expense logged | Differentiator against competitors |
| Bizum / Stripe | Settle debts and charge Premium | Closes the loop without leaving the app |
| Sentry + PITR backups | Detect production errors and recover data | Needed once there are real users |
| Staging environment | Test before production | Keep real data apart from tests |

## 10.3 Implementation plan 2027
Method: the same as the MVP (V-model, CI/CD and AI-assisted development reviewed by the team), in **two-week sprints**. Dates are indicative.

| Phase | Period | Deliverables | Milestone |
|---|---|---|---|
| 1 · Solid base | Jan–Mar | Staging, Sentry, backups, recurring expenses, push notifications | **Public v1.0** |
| 2 · AI and Premium | Apr–Jun | Receipt scanning, % splits, real-time balances, Stripe billing | **Premium launch** |
| 3 · Payments and mobile | Jul–Sep | Bizum from "To settle up", Google/Apple sign-in, iOS and Android apps | **Apps in the stores** |
| 4 · B2B | Oct–Dec | Dashboard for student halls, multi-flat, accounting export, GDPR contract (DPA), **self-hosted Supabase on AWS** (EC2 + RDS + S3) | **First B2B customer** |

```mermaid
gantt
  dateFormat YYYY-MM-DD
  title Plan 2027
  section Phase 1
  Staging, Sentry and backups   :2027-01-04, 4w
  Recurring expenses and push   :6w
  section Phase 2
  AI receipt scanning           :2027-04-05, 6w
  % splits and Realtime         :4w
  Premium (Stripe)              :2w
  section Phase 3
  Bizum                         :2027-07-05, 6w
  Social login and native apps  :6w
  section Phase 4
  B2B dashboard and export      :2027-10-04, 8w
  GDPR and first customer       :4w
```

## 10.4 Success metrics
| Metric | End-of-2027 target (indicative) |
|---|---|
| Monthly active flats | 1,000 |
| Premium conversion | 5% |
| B2B customers | 1–3 student halls |
| Production errors | < 1% of sessions with an error (Sentry) |

## 10.5 Plan risks
| Risk | Mitigation |
|---|---|
| Bizum integration complex or costly | Start with a payment link and gateway (Redsys) before direct integration |
| AI cost per receipt | Premium only; monthly limit per flat |
| Supabase dependency | Supabase is open source: in phase 4 it is self-hosted on AWS (EC2 + RDS PostgreSQL + S3), without rewriting the app |
| Payment regulation (PSD2) | Never hold money: the app starts the payment, the bank executes it |

## 10.6 Production on AWS (phase 4)
For B2B customers who need control over where their data lives, Supabase (open source) is deployed in our own AWS account. **The app code doesn't change**: same API, same RLS policies and same tests.

| Piece | AWS service |
|---|---|
| Supabase (Auth, API, Realtime) | EC2 with Docker (or ECS), in eu-west / eu-south |
| Database | RDS PostgreSQL Multi-AZ with automatic backups |
| Photos and receipts | S3 with encryption and private access |
| Web | CloudFront (or stay on Vercel) |
| Secrets and monitoring | Secrets Manager + CloudWatch |
| Deployment | The same GitHub Actions, with an extra step that deploys to AWS |

Why not from the start: building and running this infrastructure costs time and money that brings users no value in phases 1–3. The team already works with EC2 and server administration, so the migration is manageable once there are customers paying for it.

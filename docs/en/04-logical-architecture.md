# 4. Logical architecture

## 4.1 Component view
```mermaid
flowchart TB
  subgraph Client["Client (mobile browser)"]
    UI[Presentation layer<br/>React: Login, Home, Flat]
    LOG[Domain logic<br/>balances.js]
    SDK[Data client<br/>supabase-js]
    UI --> LOG
    UI --> SDK
  end
  subgraph Services["Backend as a service (Supabase)"]
    AUTH[Auth service]
    API[Auto-generated REST API]
    RPC[DB functions<br/>join_flat, is_member]
    DB[(PostgreSQL<br/>+ Row Level Security)]
    API --> DB
    RPC --> DB
    AUTH --> DB
  end
  SDK -- session JWT --> AUTH
  SDK -- queries with JWT --> API
  SDK -- rpc --> RPC
```

| Component | Responsibility |
|---|---|
| Presentation (React) | Screens, tab navigation, forms and basic validation |
| Domain logic (`balances.js`) | Balances, minimum settlement, chore rotation, invitation codes. Pure functions with no dependencies |
| Data client | API calls with the user's token |
| Authentication | Sign-up, login and JWT issuing |
| REST API | CRUD for flats, members, expenses and chores |
| DB functions | `join_flat` (join by code without exposing the flats table) and `is_member` (membership check) |
| RLS policies | Row-level authorisation: each query only returns data from the user's flats |

**Key decision:** balances are computed on the client from the expenses. At flat scale (tens of expenses a month) it is instant and keeps the logic testable in isolation.

## 4.2 Domain model
```mermaid
erDiagram
  USER ||--o{ MEMBER : "is"
  FLAT ||--|{ MEMBER : "has"
  FLAT ||--o{ EXPENSE : "records"
  FLAT ||--o{ CHORE : "organises"
  MEMBER ||--o{ EXPENSE : "pays"
  FLAT {
    uuid id
    text name
    text invite_code
  }
  MEMBER {
    uuid id
    text display_name
  }
  EXPENSE {
    uuid id
    text description
    numeric amount
    uuid[] split_between
  }
  CHORE {
    uuid id
    text title
    int done_week
  }
```

## 4.3 Business processes and data flows

### Joining a flat
```mermaid
sequenceDiagram
  actor U as User
  participant App as React app
  participant S as Supabase
  U->>App: Enters code and name
  App->>S: rpc join_flat(code, name) + JWT
  S->>S: Looks up flat by code
  alt valid code
    S->>S: Inserts member (user = auth.uid())
    S-->>App: flat id
    App-->>U: Opens the flat
  else invalid code
    S-->>App: error "Invalid code"
    App-->>U: Shows the error
  end
```

### Logging an expense and recalculating the balance
```mermaid
sequenceDiagram
  actor U as Member
  participant App as React app
  participant L as balances.js
  participant S as Supabase
  U->>App: Description, amount, participants
  App->>App: Validates amount > 0
  App->>S: insert expenses
  S->>S: RLS: is a member of the flat?
  S-->>App: OK
  App->>S: select expenses, members
  S-->>App: flat data
  App->>L: computeBalances(members, expenses)
  L-->>App: balances
  App->>L: settleUp(balances)
  L-->>App: minimum transfers
  App-->>U: Balance card + receipt + "To settle up"
```

## 4.4 Domain algorithms
**Balances (`computeBalances`):** for each expense, the payer adds the amount and each participant subtracts their share (`amount / number of participants`). Results are rounded to cents; all balances sum to 0.

**Settlement (`settleUp`):** greedy algorithm. Debtors and creditors are sorted by amount, largest first, and paired; each step transfers the minimum of what the debtor owes and what the creditor is owed. For *n* people it produces at most *n − 1* transfers.

**Rotation (`rotateChores`):** chore *i* in week *w* goes to member `(i + w) mod n`. The week is computed deterministically from the date, so every member sees the same assignment without storing it.

## 4.5 Integrations
| Integration | Type | Purpose |
|---|---|---|
| Supabase Auth | SDK (HTTPS + JWT) | User identity |
| Supabase REST/RPC | SDK (HTTPS) | Persistence |
| GitHub → GitHub Actions | Webhook | CI on every push |
| GitHub → Vercel | Git integration | Continuous deployment |
| Google Fonts | CDN | Space Grotesk and JetBrains Mono typefaces |

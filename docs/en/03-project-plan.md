# 3. Project plan

## 3.1 Approach
Actual time available: **4 days** (17–21 December 2026). We follow an iterative approach based on the **V-model**: each definition phase has a matching verification phase.

```mermaid
flowchart LR
  A[Business case] --> B[Requirements]
  B --> C[Logical architecture]
  C --> D[Physical architecture]
  D --> E[Coding]
  E --> F[Unit tests]
  F --> G[Integration / e2e tests]
  G --> H[User validation / demo]
  D -. verifies .- F
  C -. verifies .- G
  B -. verifies .- H
```

| Definition phase | Matching verification |
|---|---|
| Requirements (FR/US) | Validation in a demo with real flat users |
| Logical architecture | e2e tests of the full flow |
| Physical architecture / module design | Unit tests of `balances.js` |

## 3.2 Team and responsibilities
| Member | Role | Responsibilities |
|---|---|---|
| José Carlos Zorrilla | Tech lead · Backend · DevOps | Architecture, DB and security (Supabase), CI/CD, deployment |
| Dmitry Kravets | Frontend · QA | React screens, design, testing and test report |
| Jorge Romojaro | Product · Documentation | Business case, requirements, user guide, pitch script |
| Mohamed ElGhali Sabil | Demo · Validation | Live demo, user validation and support with manual testing |

Summary RACI matrix (R = responsible, A = approves, C = consulted):

| Deliverable | José | Dmitry | Jorge | Mohamed |
|---|---|---|---|---|
| Business case | C | C | R/A | C |
| Requirements | C | C | R/A | C |
| Logical and physical architecture | R/A | C | C | C |
| MVP (code) | R/A | R | C | C |
| Test report | C | R/A | C | R |
| User guide | C | C | R/A | C |
| Slides and pitch | R | R | R/A | R |

## 3.3 Work breakdown structure (WBS)
```
1. Management
   1.1 Define idea and scope
   1.2 Plan, roles and risks
2. Analysis
   2.1 Business case
   2.2 Requirements and user stories
3. Design
   3.1 Logical architecture
   3.2 Physical architecture and data model
   3.3 UI design (3 proposals → 1 chosen)
4. Build
   4.1 Repository and CI
   4.2 Database + RLS
   4.3 Authentication
   4.4 Flats and invitations
   4.5 Expenses and balance
   4.6 Rotating chores
   4.7 Visual redesign
5. Testing
   5.1 Unit tests
   5.2 e2e test
   5.3 Manual testing with 2+ users
6. Deployment
   6.1 Supabase (production)
   6.2 Vercel (production)
7. Closing
   7.1 Documentation (8 docs)
   7.2 Slides and pitch rehearsal
```

## 3.4 Schedule and milestones
| Day | Date | Work | Milestone |
|---|---|---|---|
| D1 | Thu 17/12 | Idea, stack, repo, working MVP, DB, deployment, redesign | **M1: MVP in production** ✅ |
| D2 | Fri 18/12 | Full documentation, manual testing with users | **M2: Docs v1** |
| D3 | Sat 19/12 | Slides, fixes for bugs found, docs review | **M3: Pitch v1** |
| D4 | Sun 20/12 | Timed rehearsal, final tweaks | **M4: Freeze** |
| — | Mon 21/12 | Presentation | **M5: Delivery** |

Critical path: *DB + RLS → Expenses and balance → Deployment → Demo*. If any of these fails there is no demo, so they were done on day one.

## 3.5 Risk register
| ID | Risk | Prob. | Impact | Mitigation |
|---|---|---|---|---|
| R1 | Very short deadline (4 days) | High | High | Locked MVP scope; non-essentials to the roadmap |
| R2 | Supabase/Vercel outage during the demo | Low | High | Bring recorded video/screenshots as backup |
| R3 | Security bug exposing other flats' data | Medium | High | RLS on every table; tests with 2 accounts |
| R4 | Rounding errors in the split | Medium | Medium | Round to cents and unit tests |
| R5 | AI-generated code the team doesn't understand | Medium | Medium | Team code review; logic in simple functions |
| R6 | Uneven workload in the group | Medium | Medium | Explicit RACI and commits from every member |
| R7 | Exceeding free-tier quotas | Low | Low | Very low usage in the MVP; monitor dashboards |

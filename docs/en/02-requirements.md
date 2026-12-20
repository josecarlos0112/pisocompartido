# 2. Requirements specification

## 2.1 Functional requirements
| ID | Requirement | Priority |
|---|---|---|
| FR-01 | The user can sign up with email and password | Must |
| FR-02 | The user can log in and log out | Must |
| FR-03 | The user can create a flat, which gets a unique 6-character invitation code | Must |
| FR-04 | The user can join a flat by entering its code and their display name | Must |
| FR-05 | The user sees the list of flats they belong to | Must |
| FR-06 | A member can log an expense with description, amount, payer and participants (everyone by default) | Must |
| FR-07 | A member can delete an expense | Should |
| FR-08 | The system calculates each member's net balance | Must |
| FR-09 | The system proposes the minimum transfers to settle debts | Must |
| FR-10 | A member can create flat chores | Must |
| FR-11 | The system assigns chores by weekly rotation among members | Must |
| FR-12 | A member can mark a chore as done for the current week | Should |
| FR-13 | The user can copy the invitation code with one tap | Could |
| FR-14 | The user can show or hide the password while typing | Should |
| FR-15 | The user can upload, change and remove a profile photo, visible to flatmates | Could |
| FR-16 | The user can choose the interface language (Spanish / English) and it is remembered | Should |
| FR-17 | The user has an account screen to change name and password and log out | Should |
| FR-18 | On first use a 3-step onboarding is shown, which can be watched again | Could |
| FR-19 | The app shows the privacy policy and team credits | Should |
| FR-20 | A member can edit an expense (description, amount, payer, participants) from an options menu | Must |
| FR-21 | Deleting an expense asks for confirmation | Should |
| FR-22 | A member can view another member's profile in the same flat: photo, join date, total paid, balance and this week's chores | Should |
| FR-23 | A member's photo can be enlarged to full screen | Could |
| FR-24 | The user can delete their account after seeing pending balances and typing a confirmation word | Must |

## 2.2 Non-functional requirements
| ID | Category | Requirement |
|---|---|---|
| NFR-01 | Security | A user can only read and modify data of flats they belong to (Row Level Security) |
| NFR-02 | Security | Passwords are handled by the auth provider; never stored in our DB |
| NFR-03 | Security | All communication over HTTPS |
| NFR-04 | Usability | Mobile-first design; buttons at least 44 px tall |
| NFR-05 | Usability | Interface fully localised; amounts in locale format (e.g. `es-ES`: decimal comma, €) |
| NFR-06 | Performance | Initial load < 2 s on 4G; JS bundle < 150 kB gzip |
| NFR-07 | Availability | Deployed on managed platforms (Vercel + Supabase) |
| NFR-08 | Maintainability | Business logic isolated in pure functions with unit tests |
| NFR-09 | Quality | Every push to `main` runs lint and tests automatically (CI) |
| NFR-10 | Cost | Runs within the providers' free tiers |
| NFR-11 | Usability | Errors appear in the user's language and explain how to fix them; never technical text |
| NFR-12 | Usability | Installable as a web app (PWA): respects notch/Dynamic Island and the home-gesture area |
| NFR-13 | Usability | With the keyboard open, the active field stays visible without manual scrolling |
| NFR-14 | Accessibility | Animations off when the system asks to "reduce motion"; buttons ≥ 44 px |
| NFR-15 | Privacy | Basic GDPR compliance: visible policy, data in the EU, limited purpose |

## 2.3 User stories
| ID | Story | Acceptance criteria |
|---|---|---|
| US-01 | As a **new user** I want to create an account with my email to start using the app | With a valid email and a password ≥ 6 characters I get straight in; if it fails I see why |
| US-02 | As the **flat organiser** I want to create a flat and get a code to invite my flatmates | After creating the flat I see its code and enter it |
| US-03 | As a **flatmate** I want to join with the code so I don't depend on links | A correct code adds me to the flat; a wrong one shows "Invalid code" |
| US-04 | As a **member** I want to log what I paid in 10 seconds | Description + amount + button; the expense appears instantly on the receipt |
| US-05 | As a **member** I want to split an expense among only some people | I can select participants; if I select none it is split among everyone |
| US-06 | As a **member** I want to see at a glance whether I owe or am owed | The main card shows "You're owed", "You owe" or "All square" with the amount |
| US-07 | As a **member** I want to know how to settle with few transfers | "A → B amount" is listed with the minimum number of movements |
| US-08 | As a **member** I want chores to be split automatically every week | Every Monday the person responsible for each chore changes |
| US-09 | As a **member** I want to mark my chore as done | The check strikes it through for that week |

## 2.4 Main use cases

```mermaid
flowchart LR
  U((User)) --> CU1[Sign up / Log in]
  U --> CU2[Create flat]
  U --> CU3[Join with code]
  M((Member)) --> CU4[Log expense]
  M --> CU5[View balance]
  M --> CU6[View settle-up transfers]
  M --> CU7[Manage chores]
  CU4 -. includes .-> CU5
  CU5 -. includes .-> CU6
```

### UC-04 Log expense
- **Actor:** flat member.
- **Precondition:** logged in and belongs to the flat.
- **Main flow:** 1) taps *+ Expense*; 2) enters description and amount; 3) picks payer (themselves by default); 4) optionally selects participants; 5) taps *Add expense*; 6) the system saves and recalculates balances.
- **Alternative flows:** amount ≤ 0 or empty description → error message, nothing saved.
- **Postcondition:** the expense appears in the history and the balance updates.

### UC-06 View settle-up transfers
- **Flow:** the system computes net balances → separates debtors and creditors → pairs largest debts first → returns the transfer list.
- **Postcondition:** the transfers bring every balance to 0.

## 2.5 Business rule: account deletion
| Case | Behaviour | Reason |
|---|---|---|
| Flat with other members | The seat is anonymised as **"Flatmate N"** (N = join order). Name, photo and account link are removed. Their expenses are kept | Deleting their expenses would break everyone else's balances |
| Flat where they were the only member | The flat is deleted with all its data | Nobody else is affected |
| Chores | The former flatmate leaves the rotation | They can't do chores |
| Pending balances | A warning with the amount per flat appears before deleting | Encourage settling up first |
| Account, email and photo | Permanently deleted | GDPR, right to erasure |

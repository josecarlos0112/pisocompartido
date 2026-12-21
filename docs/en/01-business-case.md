# 1. Business Case — piso/compartido

**Team:** José Carlos Zorrilla · Dmitry Kravets · Jorge Romojaro · Mohamed ElGhali Sabil
**Date:** December 2026 · BSc Computer Engineering, UAX

## 1.1 Problem
In a shared flat, common expenses (groceries, power, internet, cleaning products) are paid by a different person each time. The accounts are kept from memory, in phone notes or in the WhatsApp group, and cleaning chores are agreed verbally. The result:

- Nobody knows exactly who owes whom.
- Settling up takes many small transfers, sometimes crossed (A pays B and B pays A).
- Chores are forgotten or always fall on the same people, which causes friction.

## 1.2 Target users
| Profile | Main need |
|---|---|
| University student in a shared flat (18–26) | Log expenses quickly from the phone and know how much they owe |
| Young professional sharing a flat (25–35) | Settle up at month end with the fewest transfers |
| The flat's "organiser" | Split chores fairly without having to remember them |

Context: Madrid has a large university population and high rents, so flat-sharing is common among young workers too.

## 1.3 Alternatives analysed
| Alternative | Strengths | Limits for our case |
|---|---|---|
| Shared spreadsheet | Free, flexible | Awkward on a phone, fragile formulas, no chores |
| WhatsApp group | Everyone uses it | Calculates nothing; information gets lost |
| Splitwise | Market leader, very complete | Aimed at trips and generic groups; no chore management; key features behind a subscription |
| Tricount | Simple | No household chores or rotation |
| Task apps (Todoist, etc.) | Good for tasks | Don't handle money |

**Gap found:** none of the usual options combine *expenses + rotating chores* designed for everyday flat life.

## 1.4 Value proposition
> **Clear accounts, peaceful flat.** A web app that, in one place, shows how much each person owes, how to settle up with the fewest transfers, and whose turn each chore is this week.

Differentiators:
1. **Optimal settlement**: an algorithm that reduces the number of transfers needed.
2. **Chores with automatic weekly rotation**, with nobody reassigning them.
3. **Join with a 6-character code**, no links or email invitations.
4. **Mobile web**: nothing to install from a store, works on any phone.
5. **Distinctive visual identity** (supermarket receipt) that makes it recognisable.

## 1.5 MVP scope
**In:**
- Sign-up and login with email.
- Create a flat and join with an invitation code.
- Log expenses (who paid, who shares it) and delete them.
- Each member's balance and the list of minimum transfers.
- Chores with weekly rotation and marking as done.

**Out (roadmap):** integrated payments (Bizum), recurring expenses (rent), notifications, AI receipt scanning, percentage splits, native app.

## 1.6 Business model (vision)
- **Freemium:** free for 1 flat and basic features.
- **Premium (~€1.99/month per flat):** recurring expenses, reminders, export, receipt scanning.
- **B2B:** licences for student halls and *coliving* operators who manage many flats.

MVP running cost: **€0** (free tiers of Supabase, Vercel and GitHub).

## 1.7 Planned AI tools and agents
| Phase | Tool | Use |
|---|---|---|
| Ideation and business | Claude (chat) | Generate and compare ideas, analyse alternatives |
| Requirements and planning | Claude | User stories, WBS, risks |
| UI design | Claude Design | Three visual directions to choose from |
| Development | Claude (coding agent) | Generate React code, SQL and tests |
| Infrastructure | Claude with browser | Guided creation of repo, Supabase and Vercel |
| Testing | Claude + Vitest/Playwright | Generate test cases |

Details and evaluation in `08-ai-use.md`.

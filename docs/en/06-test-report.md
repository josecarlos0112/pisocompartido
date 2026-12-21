# 6. Test report

Version under test: **v0.5** (commit `0494abc`) · Environment: https://pisocompartido-tau.vercel.app

## 6.1 Strategy
| Level | Tool | Coverage | Automated |
|---|---|---|---|
| Unit | Vitest | Money and chore logic (`balances.js`) and error mapping (`errors.js`) | Yes, in CI |
| End-to-end | Playwright (Chromium, es-ES locale) | Splash, onboarding, language, login, validation, show password | Yes, in CI |
| Static analysis | ESLint | `src/` and `tests/` | Yes, in CI |
| Security (RLS) | Manual with 2–3 accounts | Isolation between flats, photos editable only by their owner | No |
| Functional / acceptance | Manual in production (iPhone app mode + desktop) | User stories | No |

Test cases were generated with AI help (Claude) from the requirements and reviewed by hand (see `08-ai-use.md`).

## 6.2 Unit tests — 17/17 ✅
**`tests/balances.test.js`**
| ID | Case | Expected result | Status |
|---|---|---|---|
| UT-01 | €30 expense paid by A split 3 ways | A +20, B −10, C −10 | ✅ |
| UT-02 | Split only between A and B | A +5, B −5, C 0 | ✅ |
| UT-03 | Several expenses with decimals | Balances sum ≈ 0 (± 0.02) | ✅ |
| UT-04 | Amount 0 | Throws an error | ✅ |
| UT-05 | Settlement {A:20, B:−10, C:−10} | B→A 10, C→A 10 | ✅ |
| UT-06 | All balances 0 | No transfers | ✅ |
| UT-07 | Rotation week 0 and 1 | Assignment shifted by one | ✅ |
| UT-08 | Invitation code | 6 characters without 0/O/1/I | ✅ |

**`tests/errors.test.js`**
| ID | Case | Expected result | Status |
|---|---|---|---|
| UT-09 | "Anonymous sign-ins are disabled" | Localised message asking for the email | ✅ |
| UT-10 | "Invalid login credentials" in ES and EN | "Email o contraseña incorrectos…" / "Wrong email or password…" | ✅ |
| UT-11 | "Codigo no valido" | "That code doesn't exist…" | ✅ |
| UT-12 | Unknown technical error | Generic message, never the technical text | ✅ |
| UT-13 | Email validation | `ana@gmail.com` ✓, `ana@gmail` ✗, empty ✗ | ✅ |

**`tests/members.test.js`**
| ID | Case | Expected result | Status |
|---|---|---|---|
| UT-14 | Anonymised member `#3` | Shown as "Flatmate 3" ("Compañero 3" in Spanish) | ✅ |
| UT-15 | Active member | Keeps their name | ✅ |
| UT-16 | Rotation with a former flatmate | Never assigned a chore | ✅ |
| UT-17 | Profile statistics | Sums amount paid and counts expenses | ✅ |

## 6.3 End-to-end tests — 4/4 ✅ (`e2e/login.spec.js`)
| ID | Case | Status |
|---|---|---|
| E2E-01 | Splash → 3-step onboarding → login | ✅ |
| E2E-02 | Onboarding doesn't show again after skipping and reloading | ✅ |
| E2E-03 | Switch to English; tapping *Sign in* without email shows "Enter your email…" | ✅ |
| E2E-04 | The eye button toggles the password between hidden and visible | ✅ |

## 6.4 Continuous integration: history and defects found
Every push to `main` runs `.github/workflows/ci.yml` (lint → unit → e2e). GitHub emails each failed run.

| Run | Change | Result | Cause / action |
|---|---|---|---|
| #1 | Initial MVP | ✅ | — |
| #4 | Visual redesign | ❌ | e2e didn't reflect the new UI → test updated |
| #5 | Documentation | ❌ | Same test still pending update |
| #6 | Splash + onboarding | ✅ | e2e rewritten for the new flow |
| #7 | v0.3 (PWA, account) | ✅ | — |
| #9 | v0.4 (languages, photos) | ❌ | 2 ambiguous selectors: lowercase "Cargando" and "EN" matching "Siguiente" |
| #10 | Selector fix | ✅ | Exact selectors (`exact: true`, case-insensitive regex) |
| #11 | Docs v0.4 + Node 22 in CI | ✅ | — |

**Reading:** the 3 failed runs were due to outdated tests after UI changes, not app bugs. The pipeline did its job: no change went "green" unless the tests reflected the real UI. Runs not listed were not reviewed one by one; the full history is in the repository's *Actions* tab.

## 6.5 Manual tests in production
| ID | Story / requirement | Steps | Expected result | Status |
|---|---|---|---|---|
| MP-01 | US-01 | Create account | Gets in and asks for the name once | ✅ |
| MP-02 | US-02 | Create "Primer Piso Prueba" | Appears with its code | ✅ |
| MP-03 | US-04 | Expense "Compra Mercadona" €25 | Appears on the receipt, total €25.00 | ✅ |
| MP-04 | NFR-04 | Open as web app on iPhone | No side scrollbar, header respects the Dynamic Island | ✅ |
| MP-05 | FR-14 | Show password with the eye | Text is shown | ✅ (e2e) |
| MP-06 | NFR-13 | Type in a lower field with the keyboard open | Field stays visible without manual scrolling | ⏳ |
| MP-07 | FR-15 | Upload profile photo | Shows in header, members, transfers and chores | ⏳ |
| MP-08 | FR-16 | Switch to EN in "My account" | Whole UI in English and remembered on reopen | ⏳ |
| MP-09 | US-03 | Second account joins with the code | Appears as a member, with their photo | ⏳ |
| MP-10 | US-07 | With 2 members, expense by A | "B → A" for half the amount | ⏳ |
| MP-11 | NFR-01 | Third account without code opens `/piso/<id>` | Sees no flat data | ⏳ |
| MP-12 | US-03 | Made-up code | "That code doesn't exist…" | ⏳ |
| MP-13 | US-08 | 2 chores with 2 members | Each assigned to a different person | ⏳ |
| MP-14 | FR-20 | Expense → ⋯ → Edit → change amount | Balance is recalculated | ⏳ |
| MP-15 | FR-21 | Expense → ⋯ → Delete | Asks for confirmation and deletes it | ⏳ |
| MP-16 | FR-22/23 | Tap a flatmate's face → tap their photo | Profile with stats; full-screen photo | ⏳ |
| MP-17 | FR-24 | With a test account in a 2-person flat, delete the account | The other sees "Flatmate N", their balances don't change and the former flatmate leaves the rota | ⏳ |
| MP-18 | FR-24 | Delete an account that is alone in a flat | The flat disappears | ⏳ |

> Complete the ⏳ items in the test session with all 3 team members.

## 6.6 Defects found in manual testing
| ID | Description | Severity | Status |
|---|---|---|---|
| D-01 | `pisocompartido.vercel.app` belongs to another project; ours is `-tau` | Medium | Documented |
| D-02 | In app mode (iPhone) a side scrollbar appeared | Low | Fixed v0.3 |
| D-03 | Content went under the clock/Dynamic Island and "Log out" disappeared when scrolling | Medium | Fixed v0.3 (fixed header + safe areas) |
| D-04 | Supabase error in English ("Anonymous sign-ins are disabled") with the UI in Spanish | Medium | Fixed v0.4 (pre-validation + mapping) |
| D-05 | The typed password couldn't be shown | Low | Fixed v0.4 |
| D-06 | With the keyboard open, the lower field was hidden | Medium | Fixed v0.4 (MP-06 pending confirmation) |
| D-07 | Lime background missing in the onboarding step 1 illustration | Low | Fixed |

## 6.7 Conclusion
Money logic is covered by unit tests and entry flows by e2e. Everything runs on every push. Manual iPhone testing found 5 usability defects, all fixed. Before the pitch, the multi-user tests remain, above all **MP-11 (isolation between flats)**, which validates the most important security requirement.

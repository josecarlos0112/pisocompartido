# 8. Use of AI tools and evaluation of their value

## 8.1 AI pipeline used
```mermaid
flowchart LR
  I[Idea and business<br/>Claude chat] --> R[Requirements and plan<br/>Claude]
  R --> D[UI design<br/>Claude Design<br/>3 proposals]
  D --> C[Code<br/>Claude agent<br/>React + SQL]
  C --> T[Tests<br/>Claude generates cases<br/>Vitest/Playwright]
  T --> O[Infra and deployment<br/>Claude with browser<br/>GitHub · Supabase · Vercel]
  O --> Doc[Documentation<br/>Claude + human review]
```

**Main tool:** Claude (Anthropic) in agent mode: an environment with a terminal, file editor and browser control, working on the project repository.

## 8.2 Use by phase
| Phase | What the AI did | What the team did |
|---|---|---|
| Ideation | Read the brief, proposed 3 ideas with their fit and recommended the fastest to build | Chose the idea and set the deadline |
| Stack | Proposed React + Supabase + Vercel over Laravel, justified by the deadline | Approved the stack |
| Code | Generated the structure, balance logic, screens and SQL schema with RLS | Reviewed and tested in production |
| Tests | Wrote unit tests and e2e tests from the requirements; ran them | Validated the expected cases |
| DevOps | Wrote the CI workflow; created the repo, invited collaborators, created Supabase, loaded the schema and deployed to Vercel using the browser | Logged in and authorised the integrations (GitHub App, Vercel) |
| Design | Researched apps in the sector and generated 3 visual directions in Claude Design | Picked the "receipt" style with option C's bottom bar |
| Documentation | Drafted the 8 documents with diagrams | Reviewed, corrected and completed the manual tests |

### Iterations driven by real testing
The team tested the app installed on an iPhone and sent screenshots to the agent. Each round of feedback became a new version within minutes:

| Team feedback (with screenshot) | Agent response |
|---|---|
| "Add more design" | v0.2: animated splash, 3-step onboarding, icons and animations |
| Side scrollbar in app mode, "Log out" disappears on scroll, no account menu | v0.3: PWA with safe areas, fixed header, My account screen |
| Password can't be shown, keyboard covers the field, error in English, they want a photo and language | v0.4: eye button, keyboard handling, localised errors, photos, ES/EN, privacy |
| Delete account, edit expenses, see other members' profiles | v0.5: account deletion with anonymisation, ⋯ menu, member profile and photo viewer |

## 8.3 Human checkpoints
The AI made no irreversible decisions on its own. The team stepped in on:
- Choice of idea, stack and design.
- Which GitHub account to create the repo in (the AI noticed the browser had the company account open and asked).
- Third-party authorisations (Claude and Vercel GitHub Apps): granted by the user.
- Credentials: the AI never typed passwords or read secret keys; only the public *anon* key was used.

## 8.4 Benefits evaluation
| Aspect | Without AI (team estimate) | With AI | Note |
|---|---|---|---|
| Idea to MVP in production | Several days | One afternoon (D1) | Biggest gain of the project |
| Set up CI + hosting + DB | ~1 day | Minutes of agent work | Guided steps in the browser |
| Unit tests | Would have been left for the end | Written alongside the code | Catch rounding errors |
| Visual design | Generic template | 3 proposals to choose from | Stronger identity for the pitch |
| Documentation | Lots of writing time | Full draft to review | Team focuses on reviewing |

*Figures without AI are team estimates, not measurements.*

## 8.5 Limitations and risks observed
- **Understanding the code:** risk of delivering code the team doesn't master. Mitigation: logic concentrated in one simple file (`balances.js`) and joint review before the pitch.
- **Agent mistakes:** early on, the agent tried a Vercel flow that would have cloned the repo into a new one; it was corrected with the import flow.
- **External context:** the agent assumed `pisocompartido.vercel.app` was our domain and it turned out to belong to another project; it noticed on seeing the page and corrected it.
- **Fragile tests:** three CI runs failed because the agent changed UI copy without updating the e2e tests. The pipeline caught it and it was fixed (see doc 06, §6.4).
- **Restricted environment:** the agent couldn't run e2e locally due to network limits; it was validated in GitHub Actions.
- **Dependence on permissions:** several steps (authorising apps, logging in) need the human; a desirable limitation for security.

## 8.6 Conclusion
AI shifted the team's work from *writing* to *specifying, reviewing and deciding*, which is exactly what the capstone brief proposes. Its main value was compressing the path to production into one day, freeing time for validation, documentation and the presentation. Responsibility for the result remains with the team.

# Decision audit: issue #24 — app shell polish

Run: issue loop 2026-12-25 (cloud). Run-log PR: #25.

## 1. Unknown URLs need a sign-in, like every other non-public route

- **Decision:** The not-found route carries no `meta.public`. A signed-in user sees the not-found page; a signed-out visitor is redirected to sign in by the existing guard. Question answered: who sees the not-found page?
- **Options considered:**
  - No `meta.public`, guard unchanged (chosen): smallest change, no new guard branch.
  - Mark it public: the guard's rule "public route + signed-in user → redirect to portfolios" would bounce signed-in users off the not-found page, which defeats it.
  - New meta flag (`anyone`) and a third guard branch so everyone sees the page: better for a public site, but changes the auth guard for a cosmetic issue.
- **Why:** The app has no public content today; every real page needs a sign-in, so a signed-out visitor gains nothing from a not-found page.
- **Blast radius & reversibility:** Front-end routing only. One route entry and one small view; revert by removing them.
- **To change it:** `frontend/src/router/index.ts` (the catch-all route and the `beforeEach` guard).
- **Confidence:** medium. Revisit if public pages (terms, privacy, landing) are added.

## 2. Replace `frontend/README.md` instead of folding it into the root README

- **Decision:** The stock Vue template is replaced by a short project-specific README in the same file. Question answered: the issue allowed "replace it or fold it into the root README".
- **Options considered:**
  - Replace in place (chosen): keeps front-end notes next to the front-end code and avoids editing the root README, which another open PR changes.
  - Fold into the root README and delete the file: one fewer file, but collides with the disclaimer PR for #22.
- **Why:** No file overlap with other open work, so the PRs merge in any order.
- **Blast radius & reversibility:** Documentation only.
- **To change it:** `frontend/README.md`.
- **Confidence:** high.

## 3. One static title, "Nestegg"

- **Decision:** The tab title is the fixed string "Nestegg"; no per-route titles.
- **Options considered:** static title (chosen); per-route titles through route meta and an `afterEach` hook (more code, not asked for).
- **Why:** The issue asks only to replace "Vite App".
- **Blast radius & reversibility:** One line in `frontend/index.html`.
- **To change it:** `frontend/index.html`.
- **Confidence:** high.

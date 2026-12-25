# Decision audit: issue #22 — disclaimer (license and legal text left to the owner)

Run: issue loop 2026-12-25 (cloud). Run-log PR: #25.

## 1. The disclaimer wording

- **Decision:** Footer: "Nestegg is a planning tool, not financial advice. Projections are estimates built from the assumptions you enter — they are not predictions or guarantees." The README carries a longer version that also names tax and investment advice and the simplified flat-rate tax model. Question answered: what does the disclaimer say?
- **Options considered:**
  - Short footer plus fuller README text (chosen).
  - A longer legal-style paragraph in the app: reads as boilerplate and crowds small screens.
  - A dismissible banner or a sign-up checkbox: stronger notice, but adds state and a consent flow nobody asked for.
- **Why:** The issue asks for "a planning tool, not financial advice" disclaimer in the app and the README; this is the plainest wording that says it.
- **Blast radius & reversibility:** Visible text on every page. Wording is the owner's voice and may need a lawyer's eye before a hosted launch. Changing it is a one-line edit.
- **To change it:** `frontend/src/App.vue` (footer), `README.md` (Disclaimer section), and the assertion in `frontend/src/__tests__/App.spec.ts`.
- **Confidence:** low. This is copy the owner should read before merging; it is not legal advice.

## 2. Only the disclaimer is built; license and legal pages are not

- **Decision:** This PR does not add a `LICENSE`, does not change the `license` fields, and adds no terms of use or privacy policy. The PR says "Part of #22" and the issue stays open. Question answered: how much of #22 can a cloud run do?
- **Options considered:**
  - Disclaimer only (chosen).
  - Pick a licence (MIT, say) and add it: irreversible in practice for a public repo, since a grant already made cannot be withdrawn for copies taken under it.
  - Draft terms and a privacy policy: legal text that depends on whether and where the app is hosted.
- **Why:** Cloud-mode rules skip legal tasks that have no safe default.
- **Blast radius & reversibility:** None; nothing was done.
- **To change it:** The owner chooses a licence and adds `LICENSE`, then aligns `backend/composer.json` (`"license": "proprietary"` today) and `frontend/package.json`.
- **Confidence:** high.

## 3. A site-wide footer

- **Decision:** The disclaimer sits in a `<footer>` in `App.vue`, shown on every route including sign-in and register.
- **Options considered:** site-wide footer (chosen); only on pages with projections (misses the first page a visitor sees); a line under each chart (repeats and is easy to forget on new views).
- **Why:** One place, always present.
- **Blast radius & reversibility:** One component.
- **To change it:** `frontend/src/App.vue`.
- **Confidence:** high.

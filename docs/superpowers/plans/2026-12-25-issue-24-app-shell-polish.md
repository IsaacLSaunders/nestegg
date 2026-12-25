# App Shell Polish Implementation Plan (issue #24)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give the app a real page title, a not-found page for unknown URLs, and a project-specific frontend README.

**Architecture:** A catch-all route at the end of the route table renders a small `NotFoundView`. The existing auth guard is unchanged, so the page is shown to signed-in users and signed-out visitors are sent to sign in, as for every other non-public route.

**Tech Stack:** Vue 3, vue-router 5, Vitest (jsdom).

**Spec:** GitHub issue #24.

## Layer map

| Layer | Branch | Tasks | Est. changed lines | App after it lands |
|---|---|---|---|---|
| 1 of 1 | `fix/app-shell-polish` (off `origin/main`) | 1–3 | ~110 | Tab reads "Nestegg"; unknown URLs show a not-found page with a way back |

**Worktree:** `.claude/worktrees/issue-24-app-shell-polish`

**Files changed:** `frontend/index.html`, `frontend/src/router/index.ts`, `frontend/src/views/NotFoundView.vue` (new), `frontend/src/router/__tests__/router.spec.ts` (new), `frontend/README.md`.

## Global Constraints

- Work only in the worktree and on the branch named in the layer map. Do not push; the orchestrator pushes.
- Commit format follows the repository's history: `<type>: <lowercase imperative subject>` with no scope (`feat`, `fix`, `docs`, `test`, `chore`, `ci`). End every commit message with the session's attribution trailers.
- Stage files by name. Never `git add -A` or `git add .`. Never stage anything under `.claude/logs`, `docs/superpowers/plans` or `docs/decision-audit` on this branch.
- Never put close, closes, fix, fixes, resolve or resolves directly before an issue number in a commit message. Write `refs #<n>`.
- Gates, all green before the layer is done: backend `php bin/phpunit` (PHP 8.5, Postgres 16, test database migrated as `make test` does); frontend `npm run type-check`, `npm run lint:check`, `npm run test:unit -- --run`, `npm run build-only`.
- No financial math in the frontend (ADR-0001). No new dependencies unless the plan names them.
- A pre-existing bug found on the way is reported to the orchestrator, not fixed in this branch.

## Review Focus

- A non-numeric id such as `/portfolios/abc` matches no real route: it must land on the not-found page, not a blank one (pinned in Task 2).
- A signed-out visitor on an unknown URL: sent to sign in by the existing guard, not shown a broken shell (guard is unchanged; no new test).
- A trailing-slash or deep unknown path such as `/a/b/c`: not-found page (pinned in Task 2).

---

### Task 1: Page title and language

**Files:** Modify `frontend/index.html`.

- [ ] **Step 1:** Set `<html lang="en">` and `<title>Nestegg</title>`. Change nothing else in the file.
- [ ] **Step 2:** Run `npm run build-only` in `frontend/`. Expected: build succeeds and `dist/index.html` contains `<title>Nestegg</title>`.
- [ ] **Step 3:** Commit `fix: set page title and document language` (`refs #24` in the body).

### Task 2: Not-found route

**Files:** Create `frontend/src/views/NotFoundView.vue`, `frontend/src/router/__tests__/router.spec.ts`. Modify `frontend/src/router/index.ts`.

**Interfaces:** Produces the route `{ path: '/:pathMatch(.*)*', name: 'not-found' }`, last in the table, lazy-loading `NotFoundView.vue`. No `meta.public`.

- [ ] **Step 1: Write the failing test** in `router.spec.ts`. Import the real router (`@/router`) and use `router.resolve()` only (it runs no guards and makes no requests):

```ts
it.each(['/nope', '/a/b/c', '/portfolios/abc', '/accounts/12/unknown'])('resolves %s to not-found', (path) => {
  expect(router.resolve(path).name).toBe('not-found')
})
it('still resolves real routes', () => {
  expect(router.resolve('/portfolios/12').name).toBe('portfolio')
  expect(router.resolve('/accounts/3/goal-seek').name).toBe('goal-seek')
  expect(router.resolve('/login').name).toBe('login')
})
```

- [ ] **Step 2:** Run `npm run test:unit -- --run src/router`. Expected: the not-found cases FAIL (name is `undefined`).
- [ ] **Step 3:** Add the catch-all route as the last entry in `routes`.
- [ ] **Step 4:** Create `NotFoundView.vue`: an `<h1>` "Page not found", one muted sentence "That address doesn't match anything in Nestegg.", and a `RouterLink` to `/portfolios` reading "Back to portfolios". Use the existing global classes (`muted`); no new global CSS.
- [ ] **Step 5:** Run the test again. Expected: PASS. Then run all four frontend gates.
- [ ] **Step 6:** Commit `fix: show a not-found page for unknown urls` (`refs #24`).

### Task 3: Frontend README

**Files:** Modify `frontend/README.md` (full replacement of the stock Vue template).

- [ ] **Step 1:** Replace the file with a short project README, in this order: one paragraph on what the frontend is (Vue 3 + TypeScript SPA for Nestegg; all projection math lives in the backend, per `docs/adr/0001-backend-only-projection-engine.md`); **Running** (normally via `make up` from the repo root; standalone with `npm install` and `npm run dev`, and `VITE_API_PROXY_TARGET` for the `/api` proxy, default `http://localhost:8000`); **Scripts** table for `dev`, `build`, `type-check`, `lint:check`, `lint`, `test:unit`, `format` (copy what each does from `package.json`); **Layout** list for `src/api`, `src/stores`, `src/lib`, `src/components`, `src/views`, `src/router`, one line each. Under 60 lines. Every command and path must exist in the repo.
- [ ] **Step 2:** Commit `docs: replace the stock frontend readme` (`refs #24`).

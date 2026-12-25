# Financial Disclaimer Implementation Plan (issue #22, disclaimer task only)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Every page of the app and the README say that Nestegg is a planning tool and not financial advice.

**Architecture:** A site-wide `<footer>` in `App.vue`, below `<main>`, so the line shows on every route including sign-in and register. Footer styles are scoped to `App.vue`. The README gets a Disclaimer section with the fuller wording.

**Tech Stack:** Vue 3, Vitest + @vue/test-utils (already a dev dependency).

**Spec:** GitHub issue #22. **Out of scope, left for the owner:** choosing a license (and aligning `composer.json` / `package.json`), and terms of use / privacy policy. Those are legal choices with no safe default; this branch does not touch `LICENSE`, `composer.json` or `package.json`.

## Layer map

| Layer | Branch | Tasks | Est. changed lines | App after it lands |
|---|---|---|---|---|
| 1 of 1 | `feat/financial-disclaimer` (off `origin/main`) | 1–2 | ~60 | A one-line disclaimer sits at the foot of every page; the README carries the full wording |

**Worktree:** `.claude/worktrees/issue-22-financial-disclaimer`

**Files changed:** `frontend/src/App.vue`, `frontend/src/__tests__/App.spec.ts` (new), `README.md`. **Do not edit `frontend/src/assets/main.css`** (another open branch changes it).

## Global Constraints

- Work only in the worktree and on the branch named in the layer map. Do not push; the orchestrator pushes.
- Commit format follows the repository's history: `<type>: <lowercase imperative subject>` with no scope (`feat`, `fix`, `docs`, `test`, `chore`, `ci`). End every commit message with the session's attribution trailers.
- Stage files by name. Never `git add -A` or `git add .`. Never stage anything under `.claude/logs`, `docs/superpowers/plans` or `docs/decision-audit` on this branch.
- Never put close, closes, fix, fixes, resolve or resolves directly before an issue number in a commit message. Write `refs #<n>`.
- Gates, all green before the layer is done: backend `php bin/phpunit` (PHP 8.5, Postgres 16, test database migrated as `make test` does); frontend `npm run type-check`, `npm run lint:check`, `npm run test:unit -- --run`, `npm run build-only`.
- No financial math in the frontend (ADR-0001). No new dependencies unless the plan names them.
- A pre-existing bug found on the way is reported to the orchestrator, not fixed in this branch.

## Exact copy

Footer (one paragraph, verbatim):

> Nestegg is a planning tool, not financial advice. Projections are estimates built from the assumptions you enter — they are not predictions or guarantees.

README section (verbatim, heading `## Disclaimer`, placed after "Common commands"):

> Nestegg is a planning tool, not financial, tax or investment advice. Its projections are estimates built from the assumptions you enter and a simplified flat-rate tax model; they are not predictions or guarantees. Talk to a qualified professional before making financial decisions.

## Review Focus

- Signed-out pages (`/login`, `/register`): the footer must show there too, because that is where a new visitor first lands (pinned in Task 1 by mounting with no user).
- Narrow screens: the footer text wraps inside the page width and adds no sideways scroll (check at 390 px).
- Short pages: the footer sits below the content, not over it; no fixed positioning.
- Screen readers: use a real `<footer>` element so the text is a landmark, not a stray `<p>`.

---

### Task 1: Site-wide footer

**Files:** Modify `frontend/src/App.vue`. Create `frontend/src/__tests__/App.spec.ts`.

- [ ] **Step 1: Write the failing test.** Mount `App` with a fresh Pinia and a memory-history router that has one stub route, with `@/api/client` mocked the same way `src/stores/__tests__/auth.spec.ts` mocks it (no network):

```ts
it('shows the disclaimer in a footer when signed out', async () => {
  const wrapper = mount(App, { global: { plugins: [createPinia(), router] } })
  await router.isReady()
  const footer = wrapper.find('footer')
  expect(footer.exists()).toBe(true)
  expect(footer.text()).toContain('Nestegg is a planning tool, not financial advice.')
  expect(footer.text()).toContain('they are not predictions or guarantees.')
})
```

- [ ] **Step 2:** Run `npm run test:unit -- --run src/__tests__`. Expected: FAIL (no footer).
- [ ] **Step 3:** Add `<footer class="colophon">` after `</main>` holding one `<p>` with the exact footer copy. Add a `<style scoped>` block: same max width and side padding as `.page` (`1060px`, `1.5rem`), `var(--ink-faint)` text at `0.78rem`, a `1px solid var(--line)` top border, bottom padding so it clears the viewport edge. No fixed or sticky positioning.
- [ ] **Step 4:** Run the test. Expected: PASS. Run the four frontend gates.
- [ ] **Step 5:** With the app running, look at `/login` and a portfolio page at 1280 px and 390 px. Expected: footer visible below the content on both, no sideways scroll added.
- [ ] **Step 6:** Commit `feat: add a not-financial-advice footer` (`refs #22`).

### Task 2: README disclaimer

**Files:** Modify `README.md`.

- [ ] **Step 1:** Add the `## Disclaimer` section with the exact README copy after the "Common commands" table.
- [ ] **Step 2:** Commit `docs: add a disclaimer to the readme` (`refs #22`).

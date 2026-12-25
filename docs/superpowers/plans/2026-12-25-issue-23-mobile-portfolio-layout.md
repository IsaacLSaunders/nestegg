# Mobile Portfolio Layout Implementation Plan (issue #23)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** No page scrolls sideways on a 390 px wide phone, and the charts' x-axis labels stay readable there.

**Architecture:** CSS-only layout fixes (wrapping flex rows, a scroll container around the accounts table, a grid minimum that cannot exceed the viewport) plus one ECharts axis setting, `axisLabel.hideOverlap`, in the shared `baseOption` so every chart drops labels that would collide. No JavaScript width detection.

**Tech Stack:** Vue 3 scoped styles, ECharts 6, Vitest.

**Spec:** GitHub issue #23. Baseline measured at 390×844: the portfolio page's `scrollWidth` exceeds the viewport by 293 px.

## Layer map

| Layer | Branch | Tasks | Est. changed lines | App after it lands |
|---|---|---|---|---|
| 1 of 1 | `fix/mobile-portfolio-layout` (off `origin/main`) | 1–3 | ~90 | Every view fits a 390 px viewport; chart axis labels no longer overlap |

**Worktree:** `.claude/worktrees/issue-23-mobile-portfolio-layout`

**Files changed:** `frontend/src/assets/main.css`, `frontend/src/views/PortfolioView.vue`, `frontend/src/views/PortfoliosView.vue`, `frontend/src/lib/projectionChart.ts`, `frontend/src/lib/__tests__/projectionChart.spec.ts`. `AccountView.vue` / `GoalSeekView.vue` only if Task 3's measurement shows overflow there. **Do not edit `frontend/src/App.vue`** (another open branch changes it): style the masthead through `main.css` selectors only.

## Global Constraints

- Work only in the worktree and on the branch named in the layer map. Do not push; the orchestrator pushes.
- Commit format follows the repository's history: `<type>: <lowercase imperative subject>` with no scope (`feat`, `fix`, `docs`, `test`, `chore`, `ci`). End every commit message with the session's attribution trailers.
- Stage files by name. Never `git add -A` or `git add .`. Never stage anything under `.claude/logs`, `docs/superpowers/plans` or `docs/decision-audit` on this branch.
- Never put close, closes, fix, fixes, resolve or resolves directly before an issue number in a commit message. Write `refs #<n>`.
- Gates, all green before the layer is done: backend `php bin/phpunit` (PHP 8.5, Postgres 16, test database migrated as `make test` does); frontend `npm run type-check`, `npm run lint:check`, `npm run test:unit -- --run`, `npm run build-only`.
- No financial math in the frontend (ADR-0001). No new dependencies unless the plan names them.
- A pre-existing bug found on the way is reported to the orchestrator, not fixed in this branch.

## Review Focus

- A long account or portfolio name on a narrow screen: the name wraps or the table scrolls inside its container; the page itself never scrolls sideways (covered by Task 3's measurement with the demo data; note any name-length risk you see).
- A long signed-in email in the masthead: the nav wraps under the brand; "Sign out" stays on one line.
- Desktop (1280 px) must look as before apart from the action-cell fix in Task 1: compare before and after.
- A 100-year horizon on a narrow chart: labels thin out, none overlap (Task 2's rendering check uses the demo account; say what you saw).
- A portfolio with one account vs seven: the legend wraps rather than overflowing (ECharts default; observe only).

---

### Task 1: Layout fixes

**Files:** Modify `frontend/src/assets/main.css`, `frontend/src/views/PortfolioView.vue`, `frontend/src/views/PortfoliosView.vue`.

- [ ] **Step 1 (masthead, `main.css`):** `.masthead-inner` gets `flex-wrap: wrap` and a small `row-gap`; `.masthead nav` gets `flex-wrap: wrap`; `.btn-link` gets `white-space: nowrap`. At `max-width: 600px`, `.page` and `.masthead-inner` use `1rem` side padding.
- [ ] **Step 2 (accounts table, `PortfolioView.vue`):** wrap the `<table class="accounts">` in `<div class="table-scroll">` with `overflow-x: auto`; keep the `v-if`/`v-else` pairing working (the `v-if` moves to the wrapper). Give `.accounts` a `min-width` so columns stay legible while scrolling inside the wrapper. Move the flex layout of the action cell off the `<td>` itself onto an inner element: `display: flex` on a table cell is what misaligns that cell's bottom border today.
- [ ] **Step 3 (headers, `PortfolioView.vue`):** `.head-row` and `.chart-head` get `flex-wrap: wrap` with a gap so the title and its buttons/toggles stack cleanly instead of squeezing.
- [ ] **Step 4 (portfolio grid, `PortfoliosView.vue`):** change the grid track to `minmax(min(19rem, 100%), 1fr)` so a card can never be wider than a 320 px screen.
- [ ] **Step 5:** Run the four frontend gates. Commit `fix: stop the portfolio page overflowing on narrow screens` (`refs #23`).

### Task 2: Chart axis labels

**Files:** Modify `frontend/src/lib/projectionChart.ts`, `frontend/src/lib/__tests__/projectionChart.spec.ts`.

- [ ] **Step 1: Write the failing test** (one per builder):

```ts
it('lets the chart hide x-axis labels that would overlap', () => {
  const opt = buildProjectionOption({ months, real: false, depletionDate: null, drawdownStart: null, drawdownEnd: null, birthDate: null })
  expect((opt.xAxis as { axisLabel: { hideOverlap?: boolean } }).axisLabel.hideOverlap).toBe(true)
})
```

and the same assertion on `buildPortfolioOption` using that describe block's existing fixtures.

- [ ] **Step 2:** Run `npm run test:unit -- --run src/lib`. Expected: both new tests FAIL.
- [ ] **Step 3:** In `baseOption`, add `hideOverlap: true` to `xAxis.axisLabel`. Keep `interval: 0`, the formatter and `TARGET_YEAR_LABELS` as they are.
- [ ] **Step 4:** Run the tests. Expected: PASS.
- [ ] **Step 5: Rendering check.** With the app running, load the demo portfolio at 390×844 and screenshot the overview chart. Expected: year/age labels are evenly thinned and none overlap. **If labels still overlap or vanish entirely, stop and report to the orchestrator** — do not invent a width-detection mechanism.
- [ ] **Step 6:** Commit `fix: hide overlapping chart axis labels` (`refs #23`).

### Task 3: Measure every view at 390 px

**Files:** none expected; `AccountView.vue` / `GoalSeekView.vue` scoped styles only if a measurement fails.

- [ ] **Step 1:** At 390×844, signed in as the demo user, record `document.documentElement.scrollWidth - window.innerWidth` on: `/login`, `/register`, `/portfolios`, the demo portfolio, its first account, that account's goal-seek page. Expected: 0 on every one.
- [ ] **Step 2:** Repeat the portfolio page at 320 px and 1280 px. Expected: 0 at 320; at 1280 the layout matches the pre-change screenshot apart from the action-cell border.
- [ ] **Step 3:** If any page fails, fix it with the same techniques as Task 1 in that view's scoped styles, re-measure, run the gates, and commit `fix: fit <view> to narrow screens` (`refs #23`). Report the full table of measurements either way.

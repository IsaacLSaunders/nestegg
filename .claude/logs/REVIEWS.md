# Review log

Append-only. One entry per reviewed layer or review round: findings and their resolutions together. Written by the issue loop (`/devflow:review`, `/devflow:address-review`).

---

## Review: `fix/app-shell-polish` — issue #24 (layer 1 of 1)

| Field | Value |
|---|---|
| Date | 2026-12-25 |
| Scope | Full review, branch vs `origin/main` |
| Reviewed commit | `b4cdbda` |
| Head after fixes | `c64bef3` |
| Reviewer | Independent subagent (did not write the change) |
| Verdict | Approve |

**Summary:** Three small commits matching the plan and the three tasks of #24: page title and `lang`, a catch-all not-found route with its view, and a project-specific `frontend/README.md`. Nothing extra in the diff.

**Changed files:** `frontend/index.html`, `frontend/src/router/index.ts`, `frontend/src/router/__tests__/router.spec.ts` (new), `frontend/src/views/NotFoundView.vue` (new), `frontend/README.md`.

### Low

1. **[Docs]** Standalone run instructions omit the running API and the required Node version. `frontend/README.md:17`.
   - **Resolution:** fixed in `ed1a25e` (states Node `^22.18.0 || >=24.12.0` from `engines` and that the API must be running at the proxy target).
2. **[Docs]** The `VITE_API_PROXY_TARGET` example set the variable to its own default. `frontend/README.md:27`.
   - **Resolution:** fixed in `ed1a25e` (example now uses a non-default value).
3. **[Tests]** The plan's Review Focus said a trailing-slash unknown path was pinned; no test case had one. `frontend/src/router/__tests__/router.spec.ts:5`. The plan's own snippet omitted the case.
   - **Resolution:** fixed in `c64bef3` (`/nope/` → `not-found`; also pins `/portfolios/12/` → `portfolio`).

**Positive observations:** the router test imports the real router and uses `resolve()`, so it pins the real route table with no mocks or requests; the route change is one line and leaves the guard alone; every command, script, path and default in the README was checked against the repo.

**Security checklist:** pass. No secrets, dependencies or endpoints added; the unknown path is never rendered or used as a redirect target; the auth guard is unchanged and applies to the new route.

**Gates after fixes (orchestrator re-run on `c64bef3`):** type-check clean; lint clean; frontend 7 files / 45 tests; build succeeds; backend 77 tests / 293 assertions.

---

## Review: `feat/financial-disclaimer` — issue #22, disclaimer task (layer 1 of 1)

| Field | Value |
|---|---|
| Date | 2026-12-25 |
| Scope | Full review, branch vs `origin/main` |
| Reviewed commit | `6be1428` |
| Head after fixes | `904386d` |
| Reviewer | Independent subagent (did not write the change) |
| Verdict | Approve |

**Summary:** A site-wide `<footer>` in `App.vue` with the exact disclaimer copy, a test that mounts the real `App` with no network, and a Disclaimer section in the root README. Copy matches the plan character for character; `main.css`, `LICENSE`, `composer.json` and `package.json` are untouched.

**Changed files:** `frontend/src/App.vue`, `frontend/src/__tests__/App.spec.ts` (new), `README.md`.

**Before review (implementer concern, orchestrator ruling):** the plan's `--ink-faint` footer colour measured 2.42:1 against the page background, below WCAG AA. Changed to `--ink-soft` (5.61:1) in `6be1428`. Plan defect.

### Low

1. **[Tests]** Only the two ends of the footer sentence were asserted. `frontend/src/__tests__/App.spec.ts:25`.
   - **Resolution:** fixed in `a7e04c0` (the footer text must equal the full copy).
2. **[Tests]** No signed-in case, so a footer shown only when signed out would pass. `frontend/src/__tests__/App.spec.ts:22`.
   - **Resolution:** fixed in `a7e04c0` (second test with a user on the auth store; the implementer confirmed it fails when the footer is limited to signed-out pages).
3. **[UI]** The footer's top rule was 24 px wider than the page content on each side at 1280 px, and the footer sits mid-viewport on short pages. `frontend/src/App.vue:48`.
   - **Resolution:** rule alignment fixed in `904386d` (border moved to the inner paragraph; measured 134–1146 px at 1280 and 24–366 px at 390, matching the content). Mid-viewport placement on short pages **declined**: the plan rules out fixed or sticky positioning, and pinning the footer to the bottom means changing the global page layout.

**Positive observations:** the test mounts the real component with a memory-history router and a mocked API client; footer styles are scoped; a real `<footer>` landmark is used.

**Security checklist:** pass. Static text only; no new inputs, endpoints, dependencies or secrets.

**Pre-existing, not from this branch:** the portfolio page overflows by 293 px at 390 px (issue #23); chart end labels clip (issue #1).

**Gates after fixes (orchestrator re-run on `904386d`):** type-check clean; lint clean; frontend 7 files / 41 tests; build succeeds; backend 77 tests / 293 assertions.

---

## Review: `ci/github-actions` — issue #21 (layer 1 of 1)

| Field | Value |
|---|---|
| Date | 2026-12-25 |
| Scope | Full review, branch vs `origin/main` |
| Reviewed commit | `acf5cd3` |
| Head after fixes | `cc69969` |
| Reviewer | Independent subagent (did not write the change) |
| Verdict | Approve |

**Summary:** One workflow with a `backend` job (PHP 8.5, Postgres 16 service, the three commands of `make test`) and a `frontend` job (npm ci, type-check, lint, unit tests, build). Matches the plan. The reviewer ran `actionlint` 1.7.12 (clean) and the four frontend gates on Node 24 / npm 11.

**Changed files:** `.github/workflows/ci.yml` (new).

### Medium

1. **[CI]** `composer install` exits 0 on a lock file that is stale against `composer.json` (reproduced). `ci.yml:49-50`.
   - **Resolution:** fixed in `cc69969`: a `composer validate --no-check-all --no-check-publish` step before install. Verified in a scratch copy: exit 0 on the repo as is, exit 2 after raising a constraint without updating the lock.

### Low

2. **[CI]** `actions/checkout@v4` and `actions/setup-node@v4` use the deprecated Node 20 action runtime. `ci.yml:41,68,71`.
   - **Resolution:** fixed in `cc69969` (both moved to `@v5`). Not verifiable locally; confirmed by the first real run on the PR.
3. **[CI]** `cancel-in-progress: true` also cancels older runs on `main`. `ci.yml:11-13`.
   - **Resolution:** fixed in `cc69969` (`cancel-in-progress` only for `pull_request` events). A queued, not yet started `main` run can still be replaced by a later one; accepted.
4. **[CI]** No `timeout-minutes` on either job. `ci.yml:17,62`.
   - **Resolution:** fixed in `cc69969` (15 minutes each).
5. **[Security]** Third-party `shivammathur/setup-php` is on a movable tag, not a commit SHA. `ci.yml:44`.
   - **Resolution:** **declined**. The cloud session cannot read other repositories to look SHAs up; the workflow has `contents: read` and no secrets. Recorded in the decision audit.

**Positive observations:** least privilege and no secrets, so fork PRs run safely; the service has a health check; the backend steps are the Makefile's `test` target verbatim.

**Security checklist:** pass, with finding 5 noted.

**Not verifiable locally:** hosted-runner setup of PHP 8.5 with `apcu`, and the run itself.

**Gates (unchanged application code; implementer run on `acf5cd3`):** backend 77 tests / 293 assertions; frontend 6 files / 39 tests, type-check and lint clean, build succeeds.

---

## Review: `chore/update-dependencies` — issue #20 (layer 1 of 1)

| Field | Value |
|---|---|
| Date | 2026-12-25 |
| Scope | Full review, branch vs `origin/main` (lock files interrogated with commands, not read line by line) |
| Reviewed commit | `05ea37c` |
| Head after fixes | `eb23e70` |
| Reviewer | Independent subagent (did not write the change) |
| Verdict | Approve, with finding 1 to be fixed before merge |

**Summary:** In-range updates of both lock files and a Dependabot config. `composer.json` has ten floors raised and nothing added, removed or widened; Symfony stays on 7.4; `package.json` is unchanged. The one significant problem was in the Dependabot config.

**Changed files:** `backend/composer.json`, `backend/composer.lock`, `backend/config/reference.php` (regenerated), `backend/config/packages/doctrine.yaml`, `frontend/package-lock.json`, `frontend/src/main.ts`, `.github/dependabot.yml` (new).

**During implementation (escalations, orchestrator rulings):**
- Type-check failed after the update (TS2578, unused `@ts-expect-error`) because `@fontsource-variable/fraunces` 5.3.2 and `public-sans` 5.3.1 now ship types. Ruling: delete the two comment lines; do not narrow the ranges.
- npm 10.9.9 crashes on `npm update` (`edgesOut`). Ruling: npm 11 accepted, on condition that `npm ci` passes on the new lock with npm 10 and npm 11. It does.
- `npm audit fix` reached 4 moderate only by downgrading `@vue/test-utils`. Ruling: keep the 5 moderate dev-only advisories.
- `backend/config/reference.php` regenerated by `cache:clear` (docblock lines only). Ruling: commit it in its own commit.

### High

1. **[Configuration]** The `symfony` group had no `update-types` and no `ignore` rule, so Dependabot would propose Symfony 8 despite `7.4.*` (Dependabot does not run the Flex plugin that enforces `extra.symfony.require`; simulated on a scratch copy). `.github/dependabot.yml:9-11`. The plan specified the group this way: plan defect.
   - **Resolution:** fixed in `b728146` (`ignore` `symfony/*` semver-major on the composer entry).

### Low

2. **[Maintainability]** The DoctrineBundle update deprecates `alias: App`. `backend/config/packages/doctrine.yaml:20`.
   - **Resolution:** fixed in `eb23e70` (line removed; nothing used the alias; `debug:container --deprecations` 3 → 1, the remaining one being the missing `intl` extension in the gate's stand-in PHP image).
3. **[Configuration]** The npm group would move the tightly pinned lint tools and propose `@types/node` majors. `.github/dependabot.yml:22-30`.
   - **Resolution:** fixed in `b728146` (`@types/node` semver-major ignored; a `frontend-lint-tools` group ahead of the general group).
4. **[Configuration]** The docker entry will probably never open a PR (floating tag `1-php8.5`). `.github/dependabot.yml:32-36`.
   - **Resolution:** **declined**. It is what the issue asks for and costs nothing.
5. **[Maintainability]** `engines` allows Node versions older than some dev dependencies now require (`^22.22.2 || ^24.15.0`); the mismatch already existed on `main`. `frontend/package.json`.
   - **Resolution:** **declined** here; follow-up issue filed at wrap-up.

**Positive observations:** the `npm audit fix` downgrade was rejected and explained; the regenerated `reference.php` is in its own commit; `package.json` untouched; only one Composer major moved (`doctrine/collections` 2 → 3, allowed by the ORM); `/login` is pixel-identical to the baseline.

**Security checklist:** pass. No application code changed. Vulnerable components: composer 74 → 0, npm 29 → 5 moderate (dev-only).

**Gates after fixes (orchestrator re-run on `eb23e70`):** backend 77 tests / 293 assertions; mapping valid; `composer audit` clean; `composer validate` passes; type-check clean; lint clean; frontend 6 files / 39 tests; build succeeds; `npm audit` 5 moderate.

---

## Review: `fix/mobile-portfolio-layout` — issue #23 (layer 1 of 1), two rounds

| Field | Value |
|---|---|
| Date | 2026-12-25 |
| Scope | Round 1: full review, branch vs `origin/main`. Round 2: scoped re-review of the fix commits |
| Reviewed commits | Round 1 `6689b0a`; round 2 `80221de` |
| Head after fixes | `9a37341` |
| Reviewer | Independent subagent (did not write the change); the same reviewer did both rounds with its own browser measurements |
| Verdict | Round 1: **Block**. Round 2: Approve |

**Summary:** CSS layout fixes so no page scrolls sideways on a phone, plus `axisLabel.hideOverlap` on the shared chart axis. The first version measured 0 px overflow with the demo data but still overflowed with ordinary non-default input; the implementer's measurement table only covered default states.

**Changed files:** `frontend/src/assets/main.css`, `frontend/src/views/PortfolioView.vue`, `PortfoliosView.vue`, `AccountView.vue`, `GoalSeekView.vue`, `frontend/src/components/AccountForm.vue`, `frontend/src/lib/projectionChart.ts`, `frontend/src/lib/__tests__/projectionChart.spec.ts`.

**Before review (implementer concerns, orchestrator rulings):** at 320 px the account and goal-seek pages still overflowed (29 and 46 px) and a no-space name overflowed by 132 px at 390 px. Ruling: both in scope (the plan's Review Focus names long names); fixed in `525d330`, `f1c5a84`, `6689b0a`.

### Round 1

#### High

1. **[Bug]** Goal-seek result tiles widen the page once a result shows: 13 px at 320 for $1M by 2035; 75–88 px at 320 and 5–18 px at 390 for ~$100M. `frontend/src/views/GoalSeekView.vue:170`.
   - **Resolution:** fixed in `bbaa6fd` (one column under 600 px). Re-review: Addressed, with regression 11.

#### Medium

2. **[Bug]** A long signed-in email widens every page (from ~44 characters at 320, ~56 at 390). `frontend/src/assets/main.css:104`.
   - **Resolution:** fixed in `bbaa6fd`. Re-review: Addressed (44, 56 and 64 characters fit).
3. **[Bug]** `max-width: 16rem` on the accounts name link wraps ordinary long names at 1280. `frontend/src/views/PortfolioView.vue:255`.
   - **Resolution:** fixed in `29ee647` (tight cap under 600 px only; 26rem above, since 28rem let a no-space name scroll the desktop table by 24 px). Re-review: Addressed.
4. **[Bug]** On phones a spaced long name is crushed to 73 px (6–7 lines). `frontend/src/views/PortfolioView.vue:249`.
   - **Resolution:** fixed in `29ee647` (10rem floor). Re-review: Addressed, see 12.

#### Low

5. **[Maintainability]** Duplicated `.field` and `.back-link` rules in scoped blocks.
   - **Resolution:** fixed in `80221de` (moved to `main.css`). Re-review: Addressed; other forms unchanged.
6. **[Style]** `.chart-head` did not wrap on the account and goal-seek pages.
   - **Resolution:** fixed in `bbaa6fd`. Re-review: Addressed.
7. **[Style]** Two closed selects truncate at 320 px.
   - **Resolution:** **declined** (readable when opened and at 390 px; a copy change). Tracked in #31.
8. **[Style]** The overview chart's legend overlaps the plot or top y label on narrow screens. `frontend/src/lib/projectionChart.ts:193`.
   - **Resolution:** **declined** (inside the canvas; outside the x-axis requirement). Tracked in #31.
9. **[Style]** No cue that the accounts table scrolls. `frontend/src/views/PortfolioView.vue:247`.
   - **Resolution:** **declined** here. Tracked in #31.
10. **[Testing]** The two new tests only assert the `hideOverlap` flag.
    - **Resolution:** **declined** (overlap on a canvas cannot be unit-tested; rendering checks are the evidence).

### Round 2 (new findings from the fix commits)

#### Medium

11. **[Bug]** Regression from `bbaa6fd`: at 901–920 px an ordinary goal-seek per-year figure broke mid-number ("$101,67 / 3"). `frontend/src/views/GoalSeekView.vue:168-173`.
    - **Resolution:** fixed in `9a37341` (`minmax(0, 2fr) minmax(max-content, 1fr)` above 600 px). The implementer's width sweep also found the account page's ending balance split at 601–1280 px for a nine-digit balance; fixed in the same commit with a full-row tile for figures longer than 10 characters (`isLong`).

#### Low

12. **[Style]** The name-column floor stopped at 600 px; the name was still 73 px wide at 601–700 px. `frontend/src/views/PortfolioView.vue:257`.
    - **Resolution:** fixed in `9a37341` (floor applies up to 900 px; above that the column is already at least 237 px wide, and a floor at every width moved the desktop columns).

**Positive observations:** the action-cell fix is the only desktop pixel change with demo data; `minmax(min(19rem, 100%), 1fr)` and the fieldset `min-width: 0` address causes, not symptoms; `App.vue` untouched.

**Security checklist:** pass. Layout and chart-option changes only.

**Not re-reviewed by the subagent:** commit `9a37341`. The orchestrator read its diff and verified it directly (below).

**Gates and checks after fixes (orchestrator, on `9a37341`):** type-check clean; lint clean; frontend 6 files / 41 tests; build succeeds; backend 77 tests / 293 assertions. In a browser at 320, 390, 901 and 1280 px: sign-in, register, portfolios, portfolio, account, goal seek and goal seek with a $1M-by-2035 result all 0 px overflow; no tile figure on more than one line.


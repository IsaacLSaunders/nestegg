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


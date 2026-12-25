# Dependency Update Implementation Plan (issue #20)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Clear the known advisories by updating both lock files within the versions the project already allows, and have Dependabot keep them current.

**Architecture:** In-range updates only: `composer update` inside the existing constraints (Symfony stays on 7.4) and `npm update` inside the existing semver ranges. No major-version bumps and no `--force`. Anything an in-range update cannot clear is listed, not forced. A Dependabot config covers composer, npm and the PHP base image.

**Tech Stack:** Composer 2 on PHP 8.5, npm, Dependabot.

**Spec:** GitHub issue #20. Baseline at `0b3ced8`: `composer audit` 74 advisories across 19 packages (25 high, 40 medium, 9 low); `npm audit` 29 (3 critical, 9 high, 17 moderate); backend 77 tests / 293 assertions; frontend 39 tests.

## Layer map

| Layer | Branch | Tasks | Est. changed lines (lock files excluded) | App after it lands |
|---|---|---|---|---|
| 1 of 1 | `chore/update-dependencies` (off `origin/main`) | 1–3 | ~80 | Same behaviour on current dependency versions; Dependabot opens weekly update PRs |

**Worktree:** `.claude/worktrees/issue-20-update-dependencies`

**Files changed:** `backend/composer.json` (only what `bump-after-update` rewrites), `backend/composer.lock`, `backend/symfony.lock` (only if Flex rewrites it), `frontend/package-lock.json`, `frontend/package.json` (only if a range must move to clear an advisory — report it first), `.github/dependabot.yml` (new). No source files are expected to change; if a gate fails after an update, report the failure to the orchestrator before editing source.

## Global Constraints

- Work only in the worktree and on the branch named in the layer map. Do not push; the orchestrator pushes.
- Commit format follows the repository's history: `<type>: <lowercase imperative subject>` with no scope (`feat`, `fix`, `docs`, `test`, `chore`, `ci`). End every commit message with the session's attribution trailers.
- Stage files by name. Never `git add -A` or `git add .`. Never stage anything under `.claude/logs`, `docs/superpowers/plans` or `docs/decision-audit` on this branch.
- Never put close, closes, fix, fixes, resolve or resolves directly before an issue number in a commit message. Write `refs #<n>`.
- Gates, all green before the layer is done: backend `php bin/phpunit` (PHP 8.5, Postgres 16, test database migrated as `make test` does); frontend `npm run type-check`, `npm run lint:check`, `npm run test:unit -- --run`, `npm run build-only`.
- No financial math in the frontend (ADR-0001). No new dependencies unless the plan names them.
- A pre-existing bug found on the way is reported to the orchestrator, not fixed in this branch.
- `composer update` must run on PHP 8.5 (the project's floor), never with `--ignore-platform-reqs`.
- No Flex recipe updates (`composer recipes:update`) in this branch.

## Review Focus

- A package that only moves by a major version: it stays where it is and is named in the report with its advisory, not forced.
- `bump-after-update` raising a floor in `composer.json`: expected (the project turns it on); confirm no constraint was widened or a package added or removed.
- A tool update that changes behaviour rather than code (ESLint, oxlint, vue-tsc, Vitest, PHPUnit): the gates still pass with zero new warnings treated as errors (`phpunit.dist.xml` fails on deprecations).
- The production build: `npm run build-only` still succeeds and the output chunks are the same set as before.
- Dependabot noise: updates are grouped so one week does not open a dozen PRs.

---

### Task 1: Backend dependencies

**Files:** `backend/composer.lock`, `backend/composer.json`, possibly `backend/symfony.lock`.

- [ ] **Step 1:** In `backend/`, on PHP 8.5: `composer update --no-interaction`. Save the list of upgraded packages.
- [ ] **Step 2:** `composer audit`. Expected: no advisories. If any remain, record package, advisory and the version that would fix it.
- [ ] **Step 3:** `git diff backend/composer.json`: only version floors may differ. Expected: no added, removed or widened requirement.
- [ ] **Step 4:** Run the backend gate (create and migrate the test database, then `php bin/phpunit`). Expected: 77 tests pass, no deprecation failures. `php bin/console doctrine:schema:validate` still reports the schema in sync.
- [ ] **Step 5:** Commit `chore: update backend dependencies` (`refs #20`), staging the changed files by name.

### Task 2: Frontend dependencies

**Files:** `frontend/package-lock.json`, possibly `frontend/package.json`.

- [ ] **Step 1:** In `frontend/`: `npm update`, then `npm audit`. If advisories remain, `npm audit fix` (never `--force`), then `npm audit` again. Record what remains and why.
- [ ] **Step 2:** `git diff frontend/package.json`. Expected: no change. If clearing an advisory needs a range change, stop and report it.
- [ ] **Step 3:** Run the four frontend gates. Expected: 39 tests pass, type-check and lint clean, build succeeds.
- [ ] **Step 4:** Commit `chore: update frontend dependencies` (`refs #20`).

### Task 3: Dependabot

**Files:** Create `.github/dependabot.yml`.

- [ ] **Step 1:** Write a `version: 2` config with three `updates` entries, each `schedule.interval: weekly` and `open-pull-requests-limit: 5`:
  - `composer` in `/backend`, with a group `symfony` matching `symfony/*` and a group `backend-minor-patch` for all other minor and patch updates;
  - `npm` in `/frontend`, with a group `frontend-minor-patch` for all minor and patch updates;
  - `docker` in `/docker/php`.
- [ ] **Step 2:** Validate it parses: `python3 -c "import yaml; d=yaml.safe_load(open('.github/dependabot.yml')); print(d['version'], [u['package-ecosystem'] for u in d['updates']])"`. Expected: `2 ['composer', 'npm', 'docker']`.
- [ ] **Step 3:** Commit `chore: add dependabot for composer, npm and docker` (`refs #20`).

# GitHub Actions CI Implementation Plan (issue #21)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Every push to `main` and every pull request runs the backend and frontend checks.

**Architecture:** One workflow, `.github/workflows/ci.yml`, with two independent jobs. The backend job mirrors `make test` on a GitHub runner with a Postgres 16 service; the frontend job runs the four frontend checks. The workflow file is validated by GitHub itself when this branch's pull request opens.

**Tech Stack:** GitHub Actions, `shivammathur/setup-php`, `actions/setup-node`.

**Spec:** GitHub issue #21. **Out of scope, left for the owner:** requiring the two jobs through branch protection (a repository setting, possible only after the checks have run once).

## Layer map

| Layer | Branch | Tasks | Est. changed lines | App after it lands |
|---|---|---|---|---|
| 1 of 1 | `ci/github-actions` (off `origin/main`) | 1 | ~80 | No app change; pushes and PRs get a `backend` and a `frontend` check |

**Worktree:** `.claude/worktrees/issue-21-github-actions-ci`

**Files changed:** `.github/workflows/ci.yml` (new). Nothing else: no README badge (another open branch changes `README.md`).

## Global Constraints

- Work only in the worktree and on the branch named in the layer map. Do not push; the orchestrator pushes.
- Commit format follows the repository's history: `<type>: <lowercase imperative subject>` with no scope (`feat`, `fix`, `docs`, `test`, `chore`, `ci`). End every commit message with the session's attribution trailers.
- Stage files by name. Never `git add -A` or `git add .`. Never stage anything under `.claude/logs`, `docs/superpowers/plans` or `docs/decision-audit` on this branch.
- Never put close, closes, fix, fixes, resolve or resolves directly before an issue number in a commit message. Write `refs #<n>`.
- Gates, all green before the layer is done: backend `php bin/phpunit` (PHP 8.5, Postgres 16, test database migrated as `make test` does); frontend `npm run type-check`, `npm run lint:check`, `npm run test:unit -- --run`, `npm run build-only`.
- No financial math in the frontend (ADR-0001). No new dependencies unless the plan names them.
- A pre-existing bug found on the way is reported to the orchestrator, not fixed in this branch.

## Review Focus

- A pull request from a fork: the workflow must need no secrets and only `contents: read`, so fork PRs run safely.
- Two quick pushes to one PR: the older run is cancelled (`concurrency`), not left burning minutes.
- Postgres not ready when the first console command runs: the service has a health check and the job waits on it.
- Drift from `make test`: the backend steps are the same three commands, in the same order, as the Makefile's `test` target.
- A dependency cache hiding a broken lock file: `npm ci` and `composer install` both install from the lock files, never update them.

---

### Task 1: The workflow

**Files:** Create `.github/workflows/ci.yml`.

- [ ] **Step 1:** Write the workflow with exactly this shape:
  - `name: CI`; triggers: `push` to `main`, and `pull_request`.
  - Top-level `permissions: contents: read`; `concurrency` grouped on workflow + ref with `cancel-in-progress: true`.
  - **Job `backend`** on `ubuntu-latest`, `defaults.run.working-directory: backend`.
    - Service `postgres:16-alpine` with `POSTGRES_DB`/`POSTGRES_USER`/`POSTGRES_PASSWORD` all `nestegg`, port `5432:5432`, and a `pg_isready -U nestegg` health check (same check as `compose.yaml`).
    - Job env `DATABASE_URL: postgresql://nestegg:nestegg@127.0.0.1:5432/nestegg?serverVersion=16&charset=utf8`.
    - Steps: `actions/checkout@v4`; `shivammathur/setup-php@v2` with `php-version: '8.5'`, `extensions: pdo_pgsql, intl, zip, apcu` (the set `docker/php/Dockerfile` installs), `coverage: none`; `composer install --no-interaction --prefer-dist --no-progress`; then the three commands of the Makefile's `test` target without the compose prefix: `php bin/console -e test doctrine:database:create --if-not-exists`, `php bin/console -e test doctrine:migrations:migrate --no-interaction --allow-no-migration`, `php bin/phpunit`.
  - **Job `frontend`** on `ubuntu-latest`, `defaults.run.working-directory: frontend`.
    - Steps: `actions/checkout@v4`; `actions/setup-node@v4` with `node-version: 24` (matches `compose.yaml`'s `node:24-alpine`), `cache: npm`, `cache-dependency-path: frontend/package-lock.json`; `npm ci`; then one step each for `npm run type-check`, `npm run lint:check`, `npm run test:unit -- --run`, `npm run build-only`.
  - Give every step a short `name`.
- [ ] **Step 2:** Validate the YAML parses: `python3 -c "import yaml,sys; d=yaml.safe_load(open('.github/workflows/ci.yml')); print(sorted(d['jobs']))"`. Expected: `['backend', 'frontend']`. Check that the `on` key did not parse as boolean `True` only (PyYAML reads bare `on` as `True`; that is expected and harmless to GitHub — just confirm the triggers are present under it).
- [ ] **Step 3:** Run each `run:` command of both jobs locally, in order, in this worktree. Expected: all pass (backend 77 tests, frontend 39 tests).
- [ ] **Step 4:** Commit `ci: run backend and frontend checks on github actions` (`refs #21`).

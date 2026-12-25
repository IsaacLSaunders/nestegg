# Decision audit: issue #20 — dependency updates and Dependabot

Run: issue loop 2026-12-25 (cloud). Run-log PR: #25.

## 1. In-range updates only

- **Decision:** `composer update` inside the existing constraints (Symfony stays on 7.4) and `npm update` inside the existing semver ranges. No major-version bumps, no `npm audit fix --force`. Question answered: how far do the updates go?
- **Options considered:**
  - In-range only (chosen): the lock files move, the declared ranges do not, and behaviour should not change.
  - Also take majors where an advisory needs one: clears more, but each major is its own migration and review.
- **Why:** Reversible and reviewable; anything left over is listed in the PR for a deliberate follow-up.
- **Blast radius & reversibility:** Every dependency version changes on merge. Revert by reverting the lock files.
- **To change it:** `backend/composer.json`, `frontend/package.json`, then re-run the updates.
- **Confidence:** high.

## 2. Dependabot scope and cadence

- **Decision:** Three ecosystems (composer in `/backend`, npm in `/frontend`, docker in `/docker/php`), weekly, at most 5 open PRs each, with minor and patch updates grouped (Symfony packages in their own group). Question answered: how noisy should automated updates be?
- **Options considered:**
  - As chosen.
  - Daily, ungrouped: fastest fixes, but a dozen PRs a week on a one-person repo.
  - Also `github-actions` and `docker-compose`: the workflows do not exist on `main` until the CI PR merges, and compose pins major image tags (`postgres:16-alpine`) where an automatic major bump would need a data migration.
- **Why:** Matches the three ecosystems the issue names and keeps the PR count low.
- **Blast radius & reversibility:** After merge, Dependabot starts opening update PRs on its own schedule. Delete the file to stop it.
- **To change it:** `.github/dependabot.yml`. Add a `github-actions` entry once the CI workflow is on `main`.
- **Confidence:** medium.

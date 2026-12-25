# Decision audit: issue #21 — CI on GitHub Actions

Run: issue loop 2026-12-25 (cloud). Run-log PR: #25.

## 1. Actions referenced by major-version tag, not pinned to a commit

- **Decision:** `actions/checkout@v5`, `actions/setup-node@v5`, `shivammathur/setup-php@v2`. Question answered: how are third-party actions referenced? (The first draft used `@v4` for the two GitHub actions; review moved them to `@v5`, which runs on the Node 24 action runtime.)
- **Options considered:**
  - Major tags (chosen): readable, receive fixes automatically.
  - Full commit SHAs: the stricter supply-chain practice for a public repo, but the cloud session cannot read other repositories to look the SHAs up, and pins need Dependabot's `github-actions` ecosystem to stay current.
- **Why:** What could be verified from this session. The workflow needs no secrets and has `contents: read` only, which limits what a compromised action could do.
- **Blast radius & reversibility:** CI only. Bumping a version is a one-line edit each.
- **To change it:** `.github/workflows/ci.yml` (`uses:` lines).
- **Confidence:** medium.

## 2. Branch protection is left to the owner

- **Decision:** The workflow is added; requiring the `backend` and `frontend` checks on `main` is not configured. The PR says "Part of #21".
- **Options considered:** leave it (chosen); set it through the API (a repository setting that changes how every other open PR can merge, and it can only name checks that have already run).
- **Why:** A settings change outside the repository's files, with effects on the owner's other merges.
- **Blast radius & reversibility:** None; nothing was done.
- **To change it:** Repository Settings → Branches (or Rules) → require status checks `backend` and `frontend`, after this PR has merged and the checks have run once on `main`.
- **Confidence:** high.

## 3. CI mirrors the dev stack's versions

- **Decision:** PHP 8.5, Node 24 and Postgres 16, the versions in `docker/php/Dockerfile` and `compose.yaml`. No version matrix.
- **Options considered:** single versions (chosen); a matrix across PHP or Node versions (the project supports exactly one PHP floor and ships one image).
- **Why:** CI should test what runs.
- **Blast radius & reversibility:** CI only.
- **To change it:** `.github/workflows/ci.yml`.
- **Confidence:** high.

## 4. No audit, coverage or deploy job

- **Decision:** Two jobs only: backend tests and frontend checks.
- **Options considered:** as chosen; add `composer audit` / `npm audit` jobs (would fail on `main` today until the dependency PR for #20 merges); add coverage upload (needs a service and a token).
- **Why:** The issue lists these two jobs. Dependabot (issue #20) covers advisories.
- **Blast radius & reversibility:** CI only.
- **To change it:** add jobs to `.github/workflows/ci.yml`.
- **Confidence:** high.

## 5. A newer push cancels a pull request's running CI, never a run on `main`

- **Decision:** `cancel-in-progress` is true only for `pull_request` events.
- **Options considered:**
  - PR-only cancellation (chosen): saves minutes on PRs; every started `main` run finishes.
  - Cancel everywhere (the plan's first shape): a quick second merge would cancel the first merge's run.
  - Group `main` runs by commit SHA so even a queued run is never replaced: every `main` commit gets a result, at the cost of parallel runs after quick merges.
- **Why:** Review finding; a result for each merge to `main` matters more than the minutes.
- **Blast radius & reversibility:** CI only. A queued, not yet started `main` run can still be replaced by a later one.
- **To change it:** the `concurrency` block in `.github/workflows/ci.yml`.
- **Confidence:** high.

## 6. `composer validate` before install

- **Decision:** The backend job fails when `composer.lock` is stale against `composer.json`.
- **Options considered:** validate step (chosen); rely on `composer install`, which only warns and exits 0.
- **Why:** Review finding, reproduced. Mirrors what `npm ci` already does for the front end.
- **Blast radius & reversibility:** A PR that edits `composer.json` without updating the lock now fails CI. Remove the step to undo.
- **To change it:** the "Validate lock file" step.
- **Confidence:** high.

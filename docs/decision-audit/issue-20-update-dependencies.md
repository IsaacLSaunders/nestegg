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

- **Decision:** Three ecosystems (composer in `/backend`, npm in `/frontend`, docker in `/docker/php`), weekly, at most 5 open PRs each, with minor and patch updates grouped (Symfony packages in their own group, the tightly pinned lint tools in theirs). Symfony majors and `@types/node` majors are ignored. Question answered: how noisy should automated updates be, and what must they never propose?
- **Options considered:**
  - As chosen.
  - Daily, ungrouped: fastest fixes, but a dozen PRs a week on a one-person repo.
  - Also `github-actions` and `docker-compose`: the workflows do not exist on `main` until the CI PR merges, and compose pins major image tags (`postgres:16-alpine`) where an automatic major bump would need a data migration.
- **Why:** Matches the three ecosystems the issue names and keeps the PR count low.
- **Blast radius & reversibility:** After merge, Dependabot starts opening update PRs on its own schedule. Delete the file to stop it.
- **To change it:** `.github/dependabot.yml`. Add a `github-actions` entry once the CI workflow is on `main`.
- **Confidence:** medium. Validated as YAML and against the documented schema; Dependabot itself has not run on it. The Symfony-major rule came from review: Dependabot does not run the Flex plugin that enforces the `7.4.*` pin.

## 3. Five moderate npm advisories are left in place

- **Decision:** The lock keeps `@vue/test-utils` 2.6.0 and its chain (`js-beautify` → `glob` / `editorconfig` → `minimatch`), which carries 5 moderate advisories (GHSA-qxr8-q827-836c, GHSA-g3hv-75wg-m249, GHSA-c859-jr93-m5j4).
- **Options considered:**
  - Keep them (chosen).
  - `npm audit fix`: reaches 4 moderate by downgrading `@vue/test-utils` to 2.4.11 and pulling in a deprecated `glob` 10; the same kind of advisory remains.
  - npm `overrides` forcing newer `glob` / `minimatch`: outside the ranges their parents declare, so it could break the test tooling.
- **Why:** Dev-only test tooling, nothing ships to users, and the fix is a release away upstream.
- **Blast radius & reversibility:** None in production.
- **To change it:** `npx npm@11 audit fix` in `frontend/`.
- **Confidence:** medium.

## 4. Two source and config changes ride along

- **Decision:** Delete the two unused `@ts-expect-error` lines in `frontend/src/main.ts`; remove `alias: App` from `backend/config/packages/doctrine.yaml`.
- **Options considered:** as chosen; or narrow the fontsource ranges to `~5.2` and leave the deprecation for later.
- **Why:** The first is required for a green type-check with the updated packages (they now ship types). The second removes a deprecation this update introduces; nothing uses the alias.
- **Blast radius & reversibility:** One line each.
- **To change it:** those two files.
- **Confidence:** high.

## 5. Lock file regenerated with npm 11

- **Decision:** `npm update` was run with npm 11 because npm 10.9.9 crashes on this tree.
- **Options considered:** npm 11 (chosen; it is what `node:24-alpine` ships); hand-editing or partial updates under npm 10.
- **Why:** `npm ci` succeeds on the new lock under both npm 10 and npm 11 and leaves it unchanged; `lockfileVersion` stays 3.
- **Blast radius & reversibility:** Lock file only.
- **To change it:** n/a.
- **Confidence:** high.

## Found, not fixed

- `frontend/package.json` `engines` (`^22.18.0 || >=24.12.0`) is looser than what some dev dependencies require (`^22.22.2 || ^24.15.0`). Already true on `main` through `npm-run-all2`; wider after this update. Follow-up issue filed.
- Vitest now warns that `vitest.config.ts` imports `./vite.config` without an extension, which a future Vite default (`configLoader: 'native'`) will not support. Not a failure today. Included in the same follow-up issue.

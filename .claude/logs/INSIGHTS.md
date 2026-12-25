# Insights log

Append-only. One entry per issue-loop round or development session (`/devflow:post-dev`).

---

## Session: 2026-12-25 - Issue loop round 1: standalone audit issues #20–#24

### What Was Implemented
- #24 → PR #26: page title and `lang`, a not-found route and view, a project-specific `frontend/README.md`.
- #22 (disclaimer task only) → PR #27: site-wide "not financial advice" footer and a README Disclaimer section. Licence and terms/privacy left to the owner.
- #21 (workflow only) → PR #28: GitHub Actions CI with `backend` and `frontend` jobs. Both passed on GitHub on the PR's first run. Branch protection left to the owner.
- #20 → PR #29: in-range dependency updates (composer advisories 74 → 0; npm 29 → 5 moderate, dev-only) and a Dependabot config.
- #23 → PR #32: every page fits 390 px and 320 px screens with ordinary and long input; chart axis labels thin out on narrow charts.
- Follow-up issues filed: #30 (Node `engines` floor, Vitest config import), #31 (small-screen polish).

### Key Decisions Made
- All five issues ran as independent PRs off `main`: their file lists do not overlap. This was arranged at planning time by keeping #23 out of `App.vue`, #22 out of `main.css`, and #24 and #21 out of the root README.
- Rulings recorded as decisions: see `docs/decision-audit/` (one file per issue) and `docs/decision-audit/2026-12-25-cloud-run.md`.
- Process ruling: each issue's plan was one layer of one to three small tasks, so each issue got ONE implementer dispatch for all its tasks and ONE independent layer review, which served as both the task review and the whole-branch review. Cost if wrong: a task-level defect is found one step later, at the layer review, as happened on #23.
- Process ruling: paperwork paths. The repository has no `.claude/devflow.md`, so gates and conventions were inferred (Makefile, `package.json` scripts, commit history). Plans went to the repository's existing `docs/superpowers/plans/`, not the loop default `docs/plans/`. Review log, insights log and stack record use the loop defaults under `.claude/logs/`.

### Files Changed
- Product branches: see the five PRs. Largest outside lock files: #29 at 384 changed lines (310 of them the regenerated `backend/config/reference.php`).
- Log branch `docs/loop-2026-12-25-log` (PR #25): five plans, this log, the review log, the stack record, five decision-audit files and the aggregated audit.

### Validation Status
- Baseline on `main` (`0b3ced8`): backend 77 tests / 293 assertions; frontend 6 files / 39 tests; type-check, lint and build clean.
- Each PR head: every gate re-run by the orchestrator after the last fix (counts in each review log entry and PR body).
- Round check (local scratch merge of all five heads onto `origin/main`, not pushed): no conflicts; backend 77 tests / 293 assertions; `composer validate` passes; frontend 8 files / 49 tests; type-check and lint clean; build succeeds. In a browser on the combination: 0 px sideways overflow on all six pages and a filled-in goal-seek result at 320, 390, 901 and 1280 px; title "Nestegg"; footer present; unknown URL shows the not-found page.
- The backend gate ran on a stand-in PHP 8.5 image (`serversideup/php:8.5-frankenphp`) because the project's own image cannot be built in the cloud sandbox (Debian mirror blocked). That image lacks the `intl` extension the project Dockerfile installs. A setup with `intl` was exercised only by GitHub Actions on PR #28.
- Not run: Dependabot itself (cannot run before merge); a real phone (measurements are desktop Chromium at phone viewport sizes).
- CI: only PR #28 has checks, because the workflow exists only on its branch. The other four PRs get checks after #28 merges and they are updated from `main`.

### Next Steps
- Owner: read the disclaimer wording in #27 (the one low-confidence decision), then merge in any order. Merging #28 first gives the others CI once they are updated from `main`.
- Owner-only leftovers: licence and terms/privacy (#22), branch protection (#21).
- Then the epics: #3 security hardening, #9 production deployment, #14 account management.

### Notes
- **Measure with real input, not fixtures.** #23's first version reported "0 px overflow on every page" and was blocked in review: goal seek overflowed once it showed a result, and a 44-character email widened every page. Layout plans should list non-default states to measure (filled-in results, long names, long emails, large figures) and a width sweep, not two widths.
- **Fixes regress at breakpoints.** The fix for the blocked finding split figures mid-number just above the two-column breakpoint (901–920 px). A sweep across widths (320 … 1280) caught it and a second, older case on the account page. Re-review fix commits; do not trust "still 0".
- **Plan defects found in review:** the Dependabot `symfony` group with no `update-types` would have proposed Symfony 8 despite the `7.4.*` pin (Dependabot does not run the Flex plugin); the footer colour `--ink-faint` fails contrast (2.4:1); the #24 plan said a trailing-slash case was pinned but its test snippet omitted it.
- **Dependency updates change types, not just versions.** Two `@ts-expect-error` lines became errors once the fontsource packages shipped types. Budget for a small source change in an update PR.
- **npm 10.9.9 crashes on `npm update` for this tree** (`edgesOut`); npm 11 works, and `npm ci` accepts the resulting lock under both.
- **Sandbox:** a nested read-only Docker mount creates the mount-point directory on the host, so "does `vendor/` exist" is the wrong test for "is vendor installed"; test for `vendor/autoload.php`.
- **Subagent commit trailers** name the model that wrote the commit, not the orchestrator's. Left as is: it is accurate.
- **The devflow hook blocks force-deleting a branch**, and the safe delete refuses an unmerged one, so the round check's local scratch branch (`scratch/round-1-check`, never pushed) could not be deleted; only its worktree was removed. The hook also matches the command text inside a heredoc, so log entries that mention it are written with the file tool.
- Pushing `.github/workflows/` from the cloud session worked, and `actions/checkout@v5` / `actions/setup-node@v5` resolve.


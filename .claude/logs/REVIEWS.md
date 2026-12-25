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


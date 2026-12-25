# Decision audit: issue #23 — mobile portfolio layout

Run: issue loop 2026-12-25 (cloud). Run-log PR: #25.

## 1. Let ECharts hide colliding axis labels instead of computing a width-aware stride

- **Decision:** `axisLabel.hideOverlap: true` on the shared x-axis. Question answered: how do the year/age labels stay readable on a narrow chart?
- **Options considered:**
  - `hideOverlap` (chosen): one line, applies to every chart, no knowledge of the chart's pixel width needed.
  - Pass the chart width into the option builders and compute the label stride from it: exact control over which years show, but threads a width through three views and the chart component.
  - ECharts `media` queries: native, but changes the option shape (`baseOption` wrapper) and every existing builder test.
- **Why:** Smallest change that fixes the collision; the existing "about ten labels" stride still governs wide charts.
- **Blast radius & reversibility:** Chart rendering only. Which labels are dropped on a narrow chart is ECharts' choice, so the visible years are not guaranteed to be round numbers. Revert by removing the one option.
- **To change it:** `frontend/src/lib/projectionChart.ts` (`baseOption`).
- **Confidence:** medium. Checked by rendering at 390 px; not covered by an automated visual test.

## 2. Scroll container for the accounts table, not a stacked card layout

- **Decision:** The accounts table keeps its columns and scrolls sideways inside its own container on narrow screens. Question answered: the issue allowed "a scroll container or a stacked card layout".
- **Options considered:**
  - Scroll container (chosen): a wrapper and two CSS rules; desktop markup unchanged.
  - Stacked cards below a breakpoint: nicer on a phone, but duplicates the row markup or needs a responsive-table rewrite.
- **Why:** Reversible and small; the page itself no longer scrolls sideways, which is the reported defect.
- **Blast radius & reversibility:** One view's markup and styles.
- **To change it:** `frontend/src/views/PortfolioView.vue`.
- **Confidence:** medium. A card layout is the better long-term phone experience.

## 3. Fix the action cell's misaligned border in the same PR

- **Decision:** The Edit/Delete cell's flex layout moves from the `<td>` to an inner element, which also fixes that cell's bottom border sitting a few pixels off the row line on desktop.
- **Options considered:** fix here (chosen), because the task restructures this table and the cause is the same rule; or file a separate issue and leave the cell as is.
- **Why:** Same table, same rule, and named in the PR body so the diff holds no surprise.
- **Blast radius & reversibility:** Cosmetic; one style rule and one wrapper element.
- **To change it:** `frontend/src/views/PortfolioView.vue` (`.row-actions`).
- **Confidence:** high.

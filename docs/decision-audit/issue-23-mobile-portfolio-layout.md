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

## 4. Scope grew: 320 px, and long names and emails

- **Decision:** Every page also fits a 320 px screen, and long unbroken names and long emails wrap instead of widening the page. Question answered: is "the portfolio page at 390 px with the demo data" enough?
- **Options considered:**
  - Fix what the issue literally measured (the portfolio page at 390 px).
  - Fix every page for ordinary input at 390 and 320 px (chosen).
- **Why:** The first version passed with the demo data and still scrolled sideways with ordinary input: a filled-in goal-seek result at 320 px, a 44-character email. The independent review blocked it.
- **Blast radius & reversibility:** CSS in six files, including global rules in `main.css` (headings and the masthead wrap; shared `.field` and `.back-link` rules). At 1280 px every page is pixel-identical to `main` apart from the action cells.
- **To change it:** `frontend/src/assets/main.css` and the views' scoped styles.
- **Confidence:** high.

## 5. A long figure takes a full row of the account page's tiles

- **Decision:** On the account page a summary figure longer than 10 characters (about $10M and up) spans the whole tile grid row, through a small `isLong` helper in the view.
- **Options considered:**
  - Character-count helper (chosen).
  - Pure CSS (`max-content` tracks, as on goal seek): changes the desktop layout for ordinary figures on this auto-fit grid.
  - Let long figures wrap or shrink the font: splits numbers mid-way, or needs container queries.
- **Why:** Before this, a long figure was cut off or split inside its 10rem tile at every width from 601 to 1280 px.
- **Blast radius & reversibility:** Changes the desktop tile layout for accounts with eight-digit figures. The threshold is a magic number tied to the tile width and font size, and no unit test covers it.
- **To change it:** `frontend/src/views/AccountView.vue` (`isLong`, `.tile.long`).
- **Confidence:** medium.

## 6. Desktop name cap of 26rem

- **Decision:** The accounts-table name link is capped at 26rem above 600 px and 16rem below, with a 10rem floor up to 900 px.
- **Options considered:** 16rem everywhere (wrapped ordinary long names on desktop); 28rem (a no-space name scrolled the desktop table by 24 px); 26rem (chosen).
- **Why:** A 50-character real name stays on one line at 1280 px while a 60-character no-space name still cannot widen the page.
- **Blast radius & reversibility:** Three CSS rules.
- **To change it:** `frontend/src/views/PortfolioView.vue`.
- **Confidence:** medium. The numbers were tuned against the current column set.

## Found, not fixed

Tracked in #31: the overview chart's legend overlaps on very narrow screens; nothing shows that the accounts table scrolls; two select labels truncate at 320 px.

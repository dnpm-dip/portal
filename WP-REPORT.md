# W15-fix: similarity workspace polish

The starting portal and integration worktrees were clean. The previous root
report is preserved unchanged in `reports/W15.md`. All source changes are in
similarity components and their tests in `packages/vue/`.

## Changes

- Equaliser columns suppress a weight label only when it equals the descriptor's
  modality label. The slider retains its parameter label as its accessible name;
  distinct labels remain visible.
- Shared grid rows, including nested subgrids, align modality headers, sliders,
  option values and disclosures. Inactive-feature notes follow the values in a
  separate shared row.
- Result explanations share the full card width. Chips retain full text in
  `title`, cap their width at 22 rem, and use measured widths and ResizeObserver
  updates to show the fitting prefix followed by an overflow count.
- The empty box was the unsupported Unicode circled-information character `ⓘ`
  emitted for INFO notes. INFO notes now render their text without that marker.
- Dialogs show matched pairs before the collapsed one-sided matches, with the
  summary “nur bei einem Patienten: n”. Filtering preserves response order in
  both lists, including unscored candidate-only entries and group headings.
  This partition applies to matches with a missing query or candidate reference;
  facts and notes follow the match list and its disclosure in contract order.
- Explicit responsive CSS stacks the two patient sections below 640 px, including
  390 px, and allows long content to wrap. Dialog keyboard navigation includes
  the new disclosure summaries.

The store, request forms, recordings, adapter components, manifests and dependency
versions are unchanged. No metric, parameter, modality, preset or label ids were
introduced into production code (D4). No gateway, GitHub access or push was used.

## Regression coverage

Seven new component tests cover repeated/distinct labels and slider naming,
placement of inactive notes, the shared chip flow, measured fitting and resize
cleanup, INFO text, collapsed one-sided matches in response order, and the
keyboard focus loop through the new disclosures. Against the original components, all seven fail;
with the changes, all seven pass. G1.13's existing placement assertion now locates
the shared grid column. Existing G1 coverage remains intact.

The browser suite additionally checks common tower/value/disclosure baselines,
chip widths beyond the old modality-column limit, and the vertical placement and
absence of horizontal overflow of both patient sections at 390 px. It captures
both mobile dialogs in addition to the required desktop and mobile screenshots.

## Portal verification

Sourced `harness/env.sh` (Node 26). Required checks passed:

| Check | Result |
| --- | --- |
| Targeted kit/http-kit/vue build | 3 projects passed |
| Nuxt module prepare in mtb, rd, admin | 3 passed |
| Full Nx test suite | 745 passed: kit 51, http-kit 172, vue 234, mtb 120, rd 147, admin 15, portal 6 |
| Full production build | 9 targets passed, including Nuxt type checking |
| Root lint | Passed |
| Archived W15 report | Byte-identical to the previous root report |

The first full test pass identified an old flex-column selector in G1.13, which
was updated for the shared grid. The first browser iteration showed that the
extra chip line height put RD's third row just below the viewport; reducing card
vertical padding by 2 px per edge restores the three-row requirement. Chip fitting
also measures the actual overflow-counter width, including narrow remaining gaps.
A replay restart also waited for another checkout to release ports 3000/4010;
its processes and files were left untouched. One otherwise passing run ended
with status 143 during cleanup; the final replay uses its own process session
to verify a successful exit. Final results below supersede these iterations.

## Final GUI verification and evidence

The prescribed backend-free Chromium replay passes: **35 PASS, 12 descriptor
capability SKIP, 0 FAIL** (47 scenarios). No expected failures, retries, flaky
outcomes, stub misses or proxy errors. The five Node stub/axe compatibility tests
and syntax checks for all 14 `.mjs` files also pass.

| Browser check | Final result |
| --- | --- |
| Initial desktop viewport, both use cases | 3 complete rows for default and Jaccard; 5 for opaque top-k |
| Card heights | Default 114.80 px; Jaccard 110.80 px; opaque top-k 82.80 px; all below 140 px |
| Tower layout | Towers, values and disclosures align; presets and towers remain visible |
| Weight change | 3 complete rows remain, without scrolling or an additional request |
| Mobile, both use cases at 390 px | Controls closed; patient sections stack; no page/dialog horizontal overflow |
| Axe | 14 scans, zero violations or rule errors; both dark scans complete and contrast passes |

Axe's known wrapped-list overlap findings remain in the evidence with successful
supplementary contrast measurements. No accessibility rule is disabled.
The integration repository contains the refreshed replay JSON and 18 screenshots,
including the three named desktop files, both mobile workspaces and both mobile
dialogs. Its G2 report rows are updated directly with this portal commit; the
obsolete proposed patch is removed. Recordings remain unchanged.

Both worktrees are committed and clean after verification. The replay's owned
servers are stopped; no gateway was started. Another review checkout immediately
reused ports 3000/4010 after the successful replay; its servers were left untouched
and this is recorded in the lifecycle evidence. Open points within W15-fix: none.

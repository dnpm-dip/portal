# G1 — usability of Ähnliche Patienten

Implemented on `similarity-g1`; GUI work is on `wp/e2e-g1` in `it-g1/e2e`.
Both worktrees started clean. The previous root report is preserved unchanged
in `reports/W15-fix2.md`. No API request bodies, action request counts/order,
contracts, recordings, metric identifiers or server texts were changed.
No GitHub access or push was used.

## Items and behavioural evidence

The named component tests are in `packages/vue/test/unit/similarity/usability.spec.ts`
unless another file is named. Existing G1.1–G1.17 coverage remains, with the
amended expectations and no DOM snapshots.

| Item | Status | Change and proving test |
| --- | --- | --- |
| P1-1 | done | Fixed collapsed strip height; only its toggle expands it. Overlay menu does not affect layout. `P1-1 P1-7 selects IGNORE…`; GUI G2.5 measures row geometry and opens comparison with one click. |
| P1-2 | done | Label-only row headline, raw `data-score`, German tooltip, conditional coverage, LABEL-only threshold divider, label/rank/score in dialog. `P1-2 P1-6 P2-2 row…`, `P1-2 inserts one threshold divider…`. |
| P1-3 | done | Visible untruncated legend and sort sentence; no legend disclosure. `P1-3 P1-5 P2-5 P2-6 shows the legend…` and `P1-3 displays the SCORE sort sentence…`. |
| P1-4 | done (portal) | Candidate classification precedes both patient columns. `P1-4 P2-3 places candidate classification…` uses unseen-empty's candidate explanation. Server reasons remain G2's responsibility. |
| P1-5 | done (portal) | Reserved one-line warning slot immediately before the list, plain warning symbol and tooltip. Same workspace test; GUI G2.5 RD verifies the MUST→IGNORE warning sequence without moving row 1. |
| P1-6 / DF4 | done | One match bar; neutral unweighted bars, full state/value text, hatched missing-data marker, mobile values below labels without bars. Row test and GUI G2.11 at 390px. |
| P1-7 | done | Direct state menu, checked radio items, Escape/outside dismissal, focus return, arrow/Home/End navigation, icons and new state words. Strip test and `P1-7 refuses more than maxMust…`; GUI G2.5 retains one search per choice. |
| P1-8 | done | Reset button, parameter-customisation suffix, persistent replacement message. Feature states alone enable reset without the suffix. `P1-8 reset restores the preset request…` verifies `{parameters:{}}` and omitted featureStates. |
| P1-9 | done | Both overviews say “Kein Fall erreicht die Trefferschwelle.”; null overviews are hidden. `P1-9` cases in both module similarity specs. |
| P1-10 | done | Clinical facts first in both compact summaries; complete facts in titles/full views. `P1-10` cases in both module similarity specs. Full patient variants unchanged. |
| P1-11 | done (portal) | Open Fallauswahl after presets, visible filter/advanced descriptions, selected-filter scope in status. `P1-11 P2-9 P2-15 groups filters…` and `P1-11 P2-11 shows selected case filters…`. |
| P2-1 | done | No first-load state word; six-second live feedback, cleared by the next action, with changed label counts. `P2-1 announces updates…`, `P2-1 appends changed descriptor label counts…`, GUI G2.3/G2.4. Optional rank-change highlight not implemented. |
| P2-2 | done | Scores and contributions use de-DE/two decimals; modality percentiles use one decimal. Row and numeric-title tests; G1.6 scale coverage retained. |
| P2-3 | done | Pair scores/levels only in titles, duplicate codes suppressed, ready announcement screen-reader-only, fixed 90vh dialog from loading. `P2-3 P2-4 separates…`; GUI P2-3 measures unchanged header y. |
| P2-4 | done | One-sided findings grouped by side, preserving per-side response/group order; initially open for up to five total one-sided findings. Same explanation test; adapted G1.7 and GUI G2.6. |
| P2-5 | done | Use-case subtitle, index ID, icon tile, back link and section labels. Workspace header test; GUI G2.1/G2.2 return to the patient record. |
| P2-6 | done | Patient Details closes outside/on Escape and restores summary focus. Workspace legend/header/details test. |
| P2-7 | done | Plain-language errors and empty state, soft alerts, retry/back actions, HTTP status only in error titles. `P2-7 P2-8 offers retry…`, retained page/config/error tests and GUI G2.7/G2.16. |
| P2-8 | done | Three skeletons while loading, first-search controls disabled, preventScroll focus and nearest status scroll followed by returning to the top. Same retry/loading test; `P2-8 Neu suchen…` in comparison-components; GUI G2.16 checks scrollY=0. |
| P2-9 | done | Heading/hint, weight shares, differing preset tick, full-width comparison rules with visible help, Erweitert. Panel test and `P2-9 marks a changed tower…`; GUI G2.11 retains tower checks. Radar/share bar retained. |
| P2-11 | done | Readable counts, no zero label counts. Status test named P1-11/P2-11. |
| P2-12 | partly | MTB two-line wrapping overview, response distribution and objective CR/PR count. `P2-12 compact MTB overview…` in m-similarity.spec.ts. Checked MtbSummaries.scala: responders = CR + PR. RD production code has no display mapping for the overview's four codes; its row displays arrive with summaries, so RD wording is left open without new data. |
| P2-15 | done | New missing-query-data hint. Panel test named P1-11/P2-9/P2-15. |

## Binding amendments used

- GUI-intuitive section 5's recorded D2, D3, D10, D11 and D12 decisions were
  implemented, not merely recommendations. D1 remains deferred.
- Workspace-Layout rule 6: transient status texts, readable counts, visible
  legend and reserved warnings replace the old state texts/legend disclosure.
- Workspace-Layout rule 7: label-only first line, conditional coverage,
  tooltip/dialog rank score, threshold divider, one match bar with contribution
  in its tooltip. DF4's mobile value-on-own-line rule is retained.
- Workspace-Layout rule 8: clinical relevance determines compact summary order;
  omitted long diagnosis text and recommendation dates remain in titles/full views.
- Compact-Rows' closed mixed one-sided disclosure is replaced by D11's two
  side-specific groups, initially open for at most five total entries.
- JSON-Contract section 8's fixed chrome and parameter placement are amended:
  old Treffer/Gesamt/Abdeckung/state words and passive angepasst chip are replaced;
  other modality USER controls move to Vergleichsregeln, filters to Fallauswahl,
  and Experten becomes Erweitert. Candidate explanation is headed Einstufung.
- GUI-Test-Plan G1.4/5/6/7/9/13 expectations follow those changes. The request
  composition and G1.17 assertions are unchanged.

## Decisions and limits

- Entry links carry the patient-record return route in a `from` navigation query;
  no API body changes. A directly opened URL without query context falls back
  to the use-case start page because a record route also needs a query ID.
- Warning text stays on one reserved line; its full text is available in title.
  Feedback uses a reserved status cell, so transient text cannot shift rows.
- Dense row spacing and the existing workspace contrast override preserve the
  three-row viewport and dark contrast while retaining the visible guidance.
- Server warning/legend/reason wording is delivered by G2. GUI assertions derive
  descriptor texts from responses and do not pin G2-owned wording.

## Verification

- Environment: Node 26.14.0, npm 11.21.3; sourced the prescribed harness env.
  `npm ci` passed in both worktrees without lockfile changes.
- Required kit/http-kit/vue build: three tasks passed. Explicit module prepare
  passed in MTB, RD and admin; full `npm run build`: nine tasks passed, including
  portal type checking. `npm run lint`: zero errors/warnings.
- `npx nx run-many -t test`: 86 files, **956 tests passed**, with no package
  below the archived report. Fifteen item-specific shared tests were added.

| Package | Files | Tests | Previous tests |
| --- | ---: | ---: | ---: |
| kit | 7 | 54 | 54 |
| http-kit | 20 | 187 | 187 |
| vue | 26 | 426 | 411 |
| mtb | 12 | 120 | 120 |
| rd | 15 | 148 | 148 |
| admin | 4 | 15 | 15 |
| portal | 2 | 6 | 6 |

- The prescribed forbidden-text grep prints nothing. The archived W15-fix2
  report SHA-256 is `cb34d296c3d4d7ee063605ebaac0e8dd694a318e3f3ce969e60f480f5820911c`,
  identical to the starting root report.
- Full prescribed Playwright replay: **43 passed, 16 documented test-metric
  capability skips, zero failures**, 274.599s. Zero stub misses/errors; all
  eighteen axe scans have zero violations. No expected-failure annotations.
- All six desktop cases meet the initial three-row criterion (opaque top-k:
  six rows). Defaults retain three rows after changing weights. Row heights:
  90.796875px for defaults/Jaccard; 66.796875px for opaque top-k.
- First-row geometry is stable through feature changes: MTB y=452.890625,
  RD y=436.890625; both width=696 and height=90.796875. The RD warning appears
  without changing its box. Both mobile cases pass DF4, both dialog headers
  retain y=53.40625 from loading to ready, and both requery checks end at scrollY=0.
- Fresh evidence: 22 PNGs plus verdicts, request/geometry/axe data and full run
  output in `it-g1/e2e/evidence/`; its report documents all GUI changes.
  Recordings were not recaptured. MTB G2.15 has no safe one-option pool entrant;
  its former skip now verifies the required server-requery fallback. RD still
  verifies an actual entrant and its exact explanation rerank.
- E2E smoke: 2 passed; axe compatibility: 3 passed; `.mjs` syntax checks pass.
  Both worktrees pass `git diff --check`; ports 3000/4010 are closed. No gateway
  was started. Both worktrees are committed and clean after verification.
- GUI tests, evidence and its report are committed separately as `b1018c5`
  on `wp/e2e-g1`.

# D56-fix — contract v0.3 portal review fixes

Implemented the eleven D56-fix items in Wave5-gate section 2. The starting
worktree was clean. The previous report is preserved unchanged in `reports/D6.md`.

## Changes

- Items 1–3: explanation fixture tests derive the ranked profile independently
  from the search profile and requested weight overrides, compare values and
  member order, and rerank with that independent profile. Empty overrides are
  covered for RD and the two unseen metrics. Transport tests compare serialized
  bodies with the literal request fixture text, including member order.
- Documented the meaning of `buildExplanationRequest.ranked`; added the toy
  metric/null-pool test for an empty rerank and exact search-form extension.
- Items 4–6 and 11: closing falls back through trigger, result list, focusable
  workspace heading and main. Visible loading/completion text is aria-hidden;
  the single live region remains outside aria-busy and starts after 100 ms.
  Dialog tests auto-unmount and clear appended nodes in afterEach, even on failure.
- Item 7: opening captures the clicked row and invalidates earlier requests before
  building/parsing the body. Builder/parser and missing-context errors belong to
  that new comparison. Request/ranked may be null before successful construction;
  retry rebuilds if no body exists and otherwise uses the captured body/profile.
- Items 8–9: added config-failure/late-response coverage, A-then-B with A last,
  and a workspace test using the real weighted aggregator to bring a pool-only
  candidate into the list and render its chips, summary and score/contribution bars.
- Item 10: the measuring span has no Vue-rendered text children; only measure()
  fills it. The overflow test now rejects the old interpolated span.
- Addendum/C7/C8: existing INFO styling and paired/one-sided ordering were already
  correct. Strengthened tests for paired array order and shared group headings in
  both parts; retained closed disclosures, INFO without marker, per-RowItems chip
  order, visually hidden overflow chips and their screen-reader copies.

## Regression evidence

The new loading, navigation-focus, parser-error and missing-context assertions
failed against the original implementation. Restoring the original measuring
span fails `fits chips by available width, counts overflow, and remeasures on
resize` (one failure). Temporary mutations were restored after each run:

- Reversing explanation.request.parameters in memory fails the MTB, RD and
  unseen-total projection tests, proving that equality alone cannot mask order
  differences. The authoritative fixture files were never changed.

- M3: removing closeComparison from load fails only the five fixture instances
  of `closes on config failure after opening and ignores the late explanation (M3)`.
  The test uses an uncached use case, because a previously successful config is
  cached by use case and would mask the rejection.
- M7: removing dialog.focus() from retry fails only the five instances of
  `retry keeps focus in the dialog and Escape closes after its button disappears`
  (48 other component tests passed in that run). No cleanup cascade remains.
- M9: mapping 404 to error fails the five `marks 404 stale without changing
  workspace status or message` cases and the five `Neu suchen sends one search,
  closes and focuses the result list` cases; 160 other tests passed in that run.

## Verification

All required commands passed with the harness environment sourced:

- `npx nx run-many -t build --projects=@dnpm-dip/kit,@dnpm-dip/http-kit,@dnpm-dip/vue`.
- `npx nuxt-module-build prepare` in mtb, rd and admin.
- `npx nx run-many -t test` (85 files, 934 tests):

| Package | Files | Tests |
| --- | ---: | ---: |
| kit | 7 | 54 |
| http-kit | 20 | 187 |
| vue | 25 | 405 |
| mtb | 12 | 120 |
| rd | 15 | 147 |
| admin | 4 | 15 |
| portal | 2 | 6 |

- `npm run build`: all nine build tasks passed, including the portal.
- `npm run lint`: zero problems; `git diff --check` passed.
- D4 grep: generated the literal-id pattern from all fixture descriptors and
  inspected matches in kit/http-kit/vue similarity source and mtb/rd runtime
  source. Only contract enumerations, tone CSS and unrelated pre-existing domain
  form/prop names matched; no metric-specific similarity logic was introduced.
- `cmp`: all thirteen authoritative contract fixtures are byte-identical in
  both http-kit and vue (26 comparisons). The archived D6 report is unchanged.
- Work is committed on `similarity`; final `git status --short` is empty.

## Decisions and open points

- The binding addendum takes precedence for dialog ordering and INFO tone;
  these needed stronger assertions rather than a rendering change.
- Transport byte checks use `JSON.stringify(body, null, 2)` plus the final newline
  because the authoritative request files are pretty-printed. This compares
  literal file text without parsing away member order or touching the fixtures.
- Completion text is visible and aria-hidden as well as loading text, preserving
  immediate ready-state feedback while the first live announcement waits 100 ms.
- No open implementation points. Browser/axe checks and a real screen-reader
  check of announcements remain the integration/GUI work package D9's remit;
  this package verifies DOM structure, focus and timing in component tests.

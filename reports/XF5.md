# Portal follow-up corrections

## Changes and regression evidence

- **X8c-1:** The tokened workspace probe bypasses a cached transient failure without deleting it. Untokened entry probes therefore retain the session cache if the workspace probe is superseded or returns 401. Two new fake-client cases cache HTTP 500 first, then exercise HTTP 503 backoff followed by `clearResult`, or HTTP 401. Both fail against the original store with three config requests instead of two; both pass with two requests after the fix. Existing retry, recovery, reset and overlapping-probe cases pass.
- **X8c-2:** Score, missing-evidence reason, contribution and preset checks find their text by content and assert `closest('.sr-only') === null`. No tooltip selectors or `isVisible()` remain in these checks. Four separate scratch mutation runs added `sr-only` to the score span, the shared reason/contribution span (tested separately for each text), and the preset span. Each run failed its corresponding assertion: one failed test and 31 skipped tests. All mutations were reverted.
- **X8c-3:** Weight-off modalities retain the visible “nicht gewichtet” badge and its explanatory sentence as the badge tooltip, with no second sentence in the cell text. A new cell-text assertion detects both weight-off phrasings before the fix and only one afterward. The visible preset has `aria-hidden="true"`; its slider still announces the option and “Vorgabe” through `aria-valuetext`. The preset ARIA assertion fails before the component change.
- **X8c-4:** Added the requested type-only narrowing to `Omit<SimilarityExplanationRequest, 'rerank' | 'patientId'>` and the one-line explanation that `afterPresetChange` is false. At the starting commit, the redundant canonicalization line was already absent following the earlier kit cleanup; there was no second computation to delete. The single signature and runtime request bytes remain unchanged. Existing explanation specs compare MTB and RD request JSON byte for byte. A scratch runtime check against built kit wrapped each fixture profile's feature states in a Proxy counting `ownKeys`: each explanation request enumerated the states exactly once, including when its input specified `afterPresetChange: true`.
- **X8c-5:** Each module test utility registers one plain anchor link stub in `onApp`. Removed the page wrappers and their local stubs; all link selectors in the two affected specs use `a[href]`. The utilities retain ordinary Vue attribute fallthrough: the existing MTB entry and RD match specs outside the permitted edit paths inspect `to`. Reading `attrs.to` for `href` preserves those specs without expanding scope. The vue usability stub is unchanged.

## Verification

The harness environment was sourced before commands. The starting worktree was clean. All edits are within the permitted paths; no requests or descriptor rules were changed.

| Package | Passing test files | Passing tests |
|---|---:|---:|
| kit | 9 | 64 |
| http-kit | 20 | 177 |
| vue | 28 | 465 |
| mtb | 12 | 141 |
| rd | 15 | 168 |
| admin | 4 | 15 |
| portal | 2 | 6 |
| Total | 90 | 1,036 |

- `npx nx run-many -t build --projects=@dnpm-dip/kit,@dnpm-dip/http-kit,@dnpm-dip/vue`: 3/3 succeeded, no cache hits.
- `npx nuxt-module-build prepare` in each of mtb, rd and admin: all succeeded.
- `npx nx run-many -t test --output-style=static`: 7/7 succeeded, no cache hits; counts above. Full captured output contained zero occurrences of “Failed to resolve component: NuxtLink”.
- Baseline module suites were also run with the original module utilities/specs temporarily restored: MTB 141/141 and RD 168/168. Final module counts are identical to their respective baselines.
- The targeted workspace/control spec passes 32/32 cases. The new probe cases and the preset ARIA assertion fail before their implementation changes. The final weight-off assertion was separately checked against the original row component: one failed case, 31 skipped, detecting both phrasings. Visibility mutation results are recorded above.
- `npm run build`: all 9 build targets succeeded, no cache hits.
- `npm run lint`: zero errors and zero warnings. Before the changes: zero errors and five `vue/one-component-per-file` warnings (two MTB page, three RD similarity); after: zero for both specs and the shared utilities.
- `git diff --check`: passed. Package changes are committed separately as kit refactor, vue fix, MTB tests and RD tests, followed by this report.
- The final `npx nx run-many -t test` rerun after formatting and mutation restoration also succeeded for all 7 targets, with no cache hits. Final cleanliness is checked with `git status --short` after the report commit.

## Open points

None within the assigned findings. Historical commit ordering remains reserved for the planned squash. The deferred architecture, schema placement, script style, share bar and undefined evidence-grade decisions are untouched. No push, GitHub access or `publishLocal` was performed.

# G3 — live-gateway UI defects

Implemented on `similarity`. The starting worktree was clean. The previous
root report is preserved unchanged as `reports/DF7.md`.

## Changes

1. MTB summaries normalize the literal evidence code `undefined` to missing
   for display. Compact recommendations have no evidence parentheses when
   missing; full summaries and compact tooltips show `Evidenzgrad: –`.
   Two regression cases render an Eribulin recommendation with that code in
   both variants and check the text and tooltip. Real evidence codes remain
   visible. RD has no recommendation evidence field, so no RD change applies.
2. Missing-query-data hints follow the entire equalizer grid, one paragraph
   per modality, using descriptor order and labels. They occupy the panel
   width, including for modalities without a tower. Towers share five grid
   rows; the former hint row is removed. Tests cover every descriptor fixture,
   multiple simultaneous hints and RD diagnosis specifically. The older
   placement/wording assertions now follow G3.
3. Similarity error messages remove a leading status-specific wrapper from
   each server issue: `Bad request: ` (400), `Forbidden: ` (403),
   `Not found: ` (404), `Conflict: ` (409), `Server error: ` (500),
   `Service unavailable: ` (503). Remaining text, including colons in the
   issue itself, is preserved. Unprefixed issues remain unchanged. The shared
   formatter covers loading, searching and comparison errors. HTTP titles,
   stale-comparison handling and retry behavior remain unchanged.

## Error-state checks

Twelve mounted-workspace cases use `SimilarityAPI` and the fake HTTP
transport's real non-2xx pipeline, not rejected mock objects. Each verifies
the rendered message. A 503 retries five times (six requests total).

| Status | Server issue / response | Displayed message |
|---|---|---|
| 400 | `Ungültiger Wert: limit` | `Ungültiger Wert: limit` |
| 400 | `Bad request: Ungültiger Wert: limit` | `Ungültiger Wert: limit` |
| 403 | `Forbidden: Zugriff verweigert` | `Zugriff verweigert` |
| 403 | Empty body | `Die Daten konnten nicht geladen werden.` |
| 404 | `Not found: Patient nicht gefunden: stale-id` | `Patient nicht gefunden: stale-id` |
| 404 | `Patient nicht gefunden: stale-id` | `Patient nicht gefunden: stale-id` |
| 409 | `Unsupported contract, supported: v0.3` | `Unsupported contract, supported: v0.3` |
| 409 | `Conflict: Inkompatibler Vertrag` | `Inkompatibler Vertrag` |
| 500 | `Server error: similarity service failed` | `similarity service failed` |
| 503 | `Similarity index not ready` | `Similarity index not ready` |
| 503 | `Similarity service not available` | `Similarity service not available` |
| 503 | `Service unavailable: Index wird aufgebaut` | `Index wird aufgebaut` |

The actual 404, 409, 500 and 503 strings were checked against
`impl/gateway-sim/app/controllers/de/dnpm/dip/rest/api/SimilarityController.scala`
(read only). The extra prefixed 400/403/409/503 cases exercise normalization;
they do not claim those exact issues originate in that controller. The
authentication layer owns 403, so its body is not fixed by the similarity
contract; the empty-body case verifies the existing German fallback.

## Decisions and limits

The brief's D4 means descriptor-driven rendering: no modality, metric,
parameter or label ids were added to generic production code. Request
composition and clinical rules are unchanged. The literal `undefined` is
normalized only by the MTB display, leaving the transport contract intact.
G3 supersedes the older hint placement assertion. The recorded section 5
decisions of GUI-intuitive remain intact, including keeping the radar.

The instruction to show the server issue alone is interpreted as removing
status wrappers, not translating arbitrary server text. The current gateway
returns wholly English issues for 409, 500 and 503 as listed above. Translating
those messages would require server text changes outside the authorized paths.
No live gateway was modified or started; error verification used its inspected
response texts through the real client pipeline.

## Verification

Sourced `harness/env.sh` before commands; Node v26.14.0.

- `npx nx run-many -t build --projects=@dnpm-dip/kit,@dnpm-dip/http-kit,@dnpm-dip/vue`:
  passed, three tasks.
- `npx nuxt-module-build prepare` in each of `packages/mtb`, `packages/rd`,
  `packages/admin`: passed.
- `npx nx run-many -t test --output-style=static`: passed, all seven packages.
  Counts below; the previous root report recorded only kit (61), unchanged.
- `npm run build`: passed.
- `npm run lint`: passed. `git diff --check`: passed.
- An isolated Chromium component mount used the real RD descriptor and view,
  `diagnosis: false`, the source panel and its scoped styles, via a temporary
  in-memory Vite entry (no gateway, no full portal theme). At a 368 px panel
  width, all four towers measured 177.8125 px high, with common top 90.90625
  and bottom 268.71875. The hint was outside all towers and the grid,
  began at 284.71875 and spanned 368 px, equal to the grid width. This checks
  actual CSS layout; the happy-dom unit suite cannot measure geometry.
- Archived DF7 report compared byte-for-byte with the original root report.
  Changed paths reviewed against the allowed scope. Final clean status is
  checked after committing the report and implementation.

| Package | Passing test files | Passing tests |
|---|---:|---:|
| kit | 8 | 61 |
| http-kit | 20 | 187 |
| vue | 27 | 443 |
| mtb | 12 | 122 |
| rd | 15 | 148 |
| admin | 4 | 15 |
| portal | 2 | 6 |

The first test run caught an old capitalized hint assertion; it was updated
to the required modality-prefixed wording before the passing full run.
No open implementation points. No push or GitHub access was performed.

# D6: portal compact rows and comparisons for contract v0.3

Base: `635f4f00`, branch `similarity`; the starting worktree was clean.
The harness environment was sourced before inspection and verification.
D5's root report is archived byte for byte as `reports/D5.md`.

## Changes

- The store checks `similarityContract`, tracks the profile of the displayed
  ranking separately from drafts and applied searches, and retains it after a
  failed re-query. Comparisons capture their compact row, request and ranked
  profile. Each open sends an explanation request; retries reuse that captured
  context. Independent comparison tokens suppress obsolete responses and stop
  503 retries after closure. Comparison failures never change workspace status
  or message. Loading, metric changes and reset close comparisons.
- Result rows, lists and summary slot types use `CompactRow`. The existing
  measured chip flow moved into `DSimilarityRowItems`, consuming candidate-level
  items followed by descriptor-ordered modality items. Chip text, tone markers,
  title, width cap, overflow counter and resize handling are retained. Overflow
  items also have screen-reader text as required by design 5.4. Explanations and
  registered renderers consume full explained rows only; `rowMode` is removed.
- The comparison dialog shows both summaries immediately, keeps a persistent live
  region outside its busy sections area, and supports loading, ready, stale and
  error states. Retry focuses the dialog before removing its button. Escape,
  focus trapping, trigger restoration and result-list fallback are covered.
  “Neu suchen” closes, submits one search and focuses the result list. Workspace
  prop changes and unmount close the comparison. The established responsive
  workspace and patient-summary layouts remain intact.
- All seventeen Vue JSON fixtures equal the http-kit copies byte for byte.
  Helpers import the new explanations and provide both fake-client explanation
  routes. MTB and RD tests use compact fixtures and explanation handlers when
  opening dialogs. No MTB/RD runtime source change was necessary.

## Regression coverage

Existing G1 identifiers remain covered. New store and component tests run over
MTB, RD, the toy metric and both unseen descriptors. They cover exact explanation
request bytes, one request per open, local re-ranking and a pool entrant, all
four identity mismatches and 404, malformed/incompatible responses and 500,
503 exhaustion and cancellation, late responses after close/load/metric/reset,
search/comparison arrival in both orders, captured retry context and ranked
retention after failed re-queries. Dialog tests cover all live-region states,
summary availability, busy scope, Escape in every state, retry focus, requery
focus, prop/unmount cleanup and renderer receipt of the explained row.
The existing review chip case now exercises `DSimilarityRowItems`; measured
resize, overflow accessibility, chip text/order/tone/title and W15-fix keyboard
and explanation-order regressions remain covered.

## Verification

| Package | Passing test files | Passing tests | W15-fix tests |
| --- | ---: | ---: | ---: |
| kit | 7 | 53 | 51 |
| http-kit | 20 | 187 | 172 |
| vue | 25 | 369 | 234 |
| mtb | 12 | 120 | 120 |
| rd | 15 | 147 | 147 |
| admin | 4 | 15 | 15 |
| portal | 2 | 6 | 6 |
| Total | 85 | 897 | 745 |

- Targeted kit/http-kit/vue build: all three projects passed.
- Nuxt module prepare: MTB, RD and admin passed.
- Full Nx test suite: all seven projects passed, counts above.
- `npm run build`: all nine targets passed, including portal Nuxt type checking.
- `npm run lint`: passed without warnings or errors.
- Required source grep for `rowMode` / `row-mode`: no matches.
- Fixture equality: 17/17; archived D5 report byte-identical to the base report.
- Diff whitespace check passed; final committed worktree status is empty.

## Decisions, deviations and open points

The contract's MTB explanation example uses a locally reranked profile; the RD
example describes the second candidate. Lifecycle test responses explicitly
align identity/profile with the opened row, then vary each identity member to
exercise stale detection. Fake HTTP route tests return the original examples
unchanged; the RD page opens the matching candidate. The toy example has no
separate explanation example, so its component fixture supplies a synthetic
full row with empty modality explanation arrays. These synthetic responses test
portal behavior and make no claim about server scoring.

The pool-entrant regression uses a synthetic pool candidate and a registered
aggregation decision to guarantee that the entrant reaches the displayed list;
the existing store tests independently assert equality with kit re-ranking.
Vue reactive profiles are unwrapped before cloning captured/local ranked data.
Contract enum tones remain legitimate source values; no metric, parameter,
modality, preset or label identifiers were added to production source.

No dependency/version files, use-case runtime source, gateway, GitHub service
or external repository was changed. No push was made. Playwright was not run:
GUI recording recapture and browser accessibility/layout verification belong to
D9 as requested. No unresolved D6 implementation point remains.

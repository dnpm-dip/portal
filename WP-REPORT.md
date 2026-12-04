# W8: MTB similarity page and entry points

## Implementation and public interfaces

- `IMTBAPIClient.similarity: ISimilarityAPI` is readonly. `MTBAPIClient` constructs the http-kit `SimilarityAPI` with `useCase: 'mtb'`; all three endpoints use `mtb/similarity/`.
- `PermissionName.SIMILARITY_SEARCH = 'mtb_similarity_search'` protects the new `/mtb/similarity/:patientId` page through its page meta, alongside the logged-in requirement and MTB navigation context.
- `MSimilarityPatientSummary` accepts `{ summary: unknown }`, validates with `mtbSimilaritySummarySchema`, and renders age at diagnosis, sex, vital status, site, main diagnosis, latest recommendation with date, evidence grade and best response with date. Null values show “–”; invalid input shows “Zusammenfassung nicht verfügbar”.
- `MSimilarityOverview` accepts `{ overview: unknown, counts: Counts }`, validates with `mtbSimilarityOverviewSchema`, and renders hits, recommendations, started therapies, evaluable cases, responders and all best-response counts. Zero hits show “Keine Treffer”; null or invalid input shows “Übersicht nicht verfügbar” without overview detail.
- The page probes availability with `ensureConfig` on mount, then supplies both components to the actual `DSimilarityWorkspace` patient, summary and overview slots. Unavailable config shows “Funktion nicht verfügbar”. The workspace owns patient/search loading and comparison; the page adds no second load call.
- The match row and patient record header supply the module client's similarity API, patient id and the respective patient's managing site to `DSimilarityEntryButton`. Visibility remains entirely with the shared button. There is no entry permission check or new navigation item; `register.ts` is unchanged.
- Logout calls the similarity store's `reset()` immediately before authentication logout, clearing availability, site, selected metric and workspace state.

## Tests

Four fixtures are copied verbatim from the binding contract examples into `packages/mtb/test/fixtures/similarity/`: MTB config, index patient, default search result and toy search result.

- Client test checks the exact paths of config, index patient and search.
- G1.9 runs over both default and toy result fixtures: adapter counts and response distribution, zero-hit empty state, null overview hidden and null counts displayed as “–” by the shared status bar. The toy contract fixture itself has zero hits, so its original overview correctly renders the empty state.
- Summary tests render the index and all returned summaries from both result examples, a populated recommendation and response, nullable members and invalid inputs.
- G1.10 mounts both actual entry locations: own site, absent site, null site, other site, config 403 and config 404. Positive cases assert the destination; all cases exercise the availability probe without granting similarity permissions in the test.
- The page smoke test mounts the real page/workspace with `createFakeClient` config/index/search handlers, checks meta, patient/row/overview slots, exact request sequence and both summaries in the comparison dialog. Config 403/404 show the unavailable message and make no patient/search request.
- Test-only aliases for `#app` and `#imports` provide route/meta helpers so real page components can run in the existing Vue harness. Existing specs are retained; only the client spec gains a case.

## Verification

All required commands passed:

| Command | Result |
| --- | --- |
| `npm ci` | Exit 0; existing dependency audit findings reported, no dependency changes |
| `npx nx run-many -t build --projects=@dnpm-dip/kit,@dnpm-dip/http-kit,@dnpm-dip/vue` | 3 tasks succeeded |
| `(cd packages/mtb && npx nuxt-module-build prepare)` | Exit 0; Nuxt types generated |
| `npm run test --workspace=packages/mtb` | 12 files, 108 tests passed |
| `npx nx run-many -t build --projects=@dnpm-dip/mtb` | 5 dependency-ordered tasks succeeded |
| `npx eslint packages/mtb packages/portal/pages/logout.vue` | Exit 0, no findings |
| `git diff --check` | Exit 0 |
| `git diff --name-only similarity-ui...HEAD` | Only `packages/mtb/`, `packages/portal/pages/logout.vue` and `WP-REPORT.md` |

## Decisions, scope and remaining work

- Read the predecessor W7 report before replacing it. This implementation uses `'MTB'` for store and shared component boundaries, as requested by the W7 handoff; only the HTTP constructor uses `'mtb'`. The installed W7-fix also accepts lower case.
- Null overview details are hidden; the shared workspace status bar owns checked/eligible/returned and descriptor label counts, including “–” for unavailable counts. The MTB overview does not duplicate those generic counts.
- The authorized logout reset needs an explicit import and a store binding obtained during setup, in addition to the reset line. These are the only supporting edits in that file; the existing logout flow is otherwise untouched.
- W8's explicit scope overrides the general convention to mirror MTB changes into RD; W11 owns RD. Production MTB similarity code contains no metric, parameter, modality, preset or label ids or metric text. Fixture/test ids are allowed by addendum D4.
- The initial worktree was clean. All source, test and report changes stay within the authorized paths. No release metadata, dependencies, lockfile, generated files or shared packages are committed. No push or GitHub access was performed.
- No W8 implementation items remain open. Browser/G2 scenarios and integrated gateway/authentication checks remain with W12; this package verifies their page and entry contracts in the component harness.

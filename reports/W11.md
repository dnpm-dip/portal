# W11: RD similarity page and entry points

## Delivered

- `IRDHTTPClient` and `RDHTTPClient` expose `readonly similarity: ISimilarityAPI`, implemented by http-kit's `SimilarityAPI` with transport path prefix `rd/similarity/`.
- Added `PermissionName.SIMILARITY_SEARCH = 'rd_similarity_search'`.
- Added `RSimilarityPatientSummary` with prop `summary: unknown`. It validates with `rdSimilaritySummarySchema`, renders age band, sex, vital status, site, all diagnoses including system, verification status and genes. Null/empty values and invalid summaries have neutral “–” placeholders.
- Added `RSimilarityOverview` with props `overview: unknown` and `counts: Counts`. It validates with `rdSimilarityOverviewSchema`, renders hit totals, verification counts, top diagnoses and genes, an empty state for zero hits and “Übersicht nicht verfügbar” for null/invalid overviews. Unknown eligibility and label counts remain “–”.
- Added `/rd/similarity/:patientId` with required login, RD navigation context and similarity-search permission metadata. It probes config through the shared store and supplies RD components to the workspace's patient, summary and overview slots. Unavailable config displays “Funktion nicht verfügbar”.
- Added the shared entry button to query match rows and patient record headers, passing the module similarity API and each patient's managing site. The shared button controls availability and own-site visibility.

## Verification

All required checks passed:

- `npm ci`.
- `npx nx run-many -t build --projects=@dnpm-dip/kit,@dnpm-dip/http-kit,@dnpm-dip/vue`: 3 projects succeeded.
- `(cd packages/rd && npx nuxt-module-build prepare)`: generated types successfully.
- `npm run test --workspace=packages/rd`: 14 files, 129 tests passed.
- `npx nx run-many -t build --projects=@dnpm-dip/rd`: 5 dependency-ordered tasks succeeded.
- `npx eslint packages/rd`: no findings.
- `git diff --check`: clean.
- `git diff --name-only similarity-ui...HEAD`: changes confined to `packages/rd/` and this report.

Copied the three RD contract examples unchanged to `test/fixtures/similarity/`. Added transport path/encoding checks, summary tests over index and result examples, null/list/invalid summary cases, G1.9 over the RD result fixture plus an in-memory null overview, G1.10 for both entry locations (own/missing/other site and config 403/404), and page smoke/unavailability tests using the fake client. Existing specs are unchanged. Test-local Nuxt aliases permit mounting the real pages; the page test asserts metadata, rendered slot content and exactly one search.

## Decisions and scope

- Followed the W7 handoff: store and component use-case arguments are `RD`; only the API constructor receives `rd`. The page leaves loading/searching to the shared workspace after its availability probe.
- The null-overview instruction “hidden” means hiding overview details while retaining the required unavailable message and transport counts. It does not conceal known checked/returned counts.
- Metric ids and metric texts occur only in copied test fixtures; production additions contain none. Verification status labels are RD adapter chrome, independent of metric descriptors.
- Read the previous W7 report, binding design/contract/spec sections, GUI test plan, interface map and repository agent guides before implementation. The initial worktree was clean.
- The parallel MTB implementation is owned by W8; the local MTB package had no similarity counterparts to reuse. The brief's explicit RD-only scope takes precedence over the general mirroring convention. Navigation registration and logout are unchanged.
- No dependencies or version files changed. No files outside the worktree were edited; no push or GitHub access was performed.

No W11 deliverables remain open. Browser/G2 integration remains with W12; this package verifies the real workspace with default RD fixtures in happy-dom.

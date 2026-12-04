# W0b — Portal similarity data layer

## Built

- Shared MTB/RD HTTP models and exported zod schemas, including all nine `type`-discriminated modality details, row summaries and overview amendments. Type aliases derive from schemas to keep compile-time and runtime contracts aligned. Unknown object properties are stripped; enum values, numeric ranges and nullability are checked without rounding or filling omitted optional fields.
- `SimilarityAPI` uses the existing use-case-bound `BaseAPI` pattern. Relative paths preserve an API base path; patient ids are URI-component encoded; response bodies and HTTP error statuses pass through. Parsing is explicit via the exported schemas or `parseSearchResult`.
- Framework-free ranking helpers with their own structural types, fixed modality summation order, step weights `[0, 1, 3, 5]`, integer score keys and Unicode code-point id ordering. Re-ranking preserves labels and comparison details, updates scores, coverage, weights, contributions and ranks, and does not mutate input rows.
- Eight hand-made JSON documents: config, index patient, search request and search result for each use case. Each result/pool includes six candidates covering every label, missing modalities and display texts. MTB matches exercise molecular rungs 1–4, recommendation/response summaries and an unscored VUS. Configs contain every preset. These are UI/transport examples, not phenotype null-calibration or full backend scorer vectors.
- Tests cover M1–M10 and R1–R9 aggregate/coverage numbers, M12's bound, score-key ties, label/score sorting, code-point ids, re-query branches, random re-ranking invariance, zero-step independence, outside-candidate bounds, wire-to-kit compatibility, request/response transport and error statuses. Optional external JSON fixtures are parsed by filename; unrecognised filenames fail explicitly.

## Public signatures and usage

All additions are exported from their package root.

```ts
new SimilarityAPI({ client, useCase: 'mtb' | 'rd' /* constructor accepts string */ })
getConfig(): Promise<SimilarityConfig>
getIndexPatient(patientId: string): Promise<IndexPatientView>
search(request: SearchRequest): Promise<SearchResult>
parseSearchResult(json: unknown): SearchResult

stepWeight(step: WeightStep): number
aggregate(modalities: Partial<Record<Modality, ModalityScore>>, profile: WeightProfile): { S: number; C: number }
sortKey(score: number): number
compareRows(a: RankRow, b: RankRow, sortMode: SortMode): number
rerank<T extends RankRow>(pool: RankPool<T>, profile: WeightProfile, sortMode: SortMode): T[]
bound(pool: RankPool, profile: WeightProfile): number
needsRequery(pool: RankPool, profile: WeightProfile, shown: readonly RankRow[]): boolean
effectiveProfile<T extends object>(preset: T, overrides: ProfileOverrides<T>): T
```

`aggregate` consumes per-modality `s`, `g` and `assessable` (`g = s` in v0). A zero total weight throws `RangeError`, including for an empty re-ranking pool. `rerank` returns all pooled entries in the requested order; the caller filters by `minLabel` and takes `limit` before passing `shown` to `needsRequery`. Supply the effective request's weights and use case as the profile. `needsRequery` uses `profile.sortMode` when supplied, otherwise derives it from `useCase`/`preset` (MTB BALANCED/THERAPY_COURSE use SCORE; all others LABEL).

These helpers cover weight-only previews. Callers must request fresh results for non-weight changes. `allModalitiesMustMatch` always requires a fresh request. `effectiveProfile` merges explicit settings over a preset object, merging per-key maps and replacing arrays, while preserving false and zero and ignoring undefined top-level overrides. It does not choose a preset or derive patient-dependent SAME_DIAGNOSIS MUST features; those arrive from the backend's effective request. It is not a request validator.

### kit exported names

Functions: `stepWeight`, `aggregate`, `sortKey`, `compareRows`, `rerank`, `bound`, `needsRequery`, `effectiveProfile`.

Constants: `modalityOrder`, `labelOrder`.

Types: `WeightStep`, `MatchLabel`, `SortMode`, `Modality`, `WeightProfile`, `ModalityScore`, `RankRow`, `RankPool`, `ProfileOverrides`.

### http-kit exported names

Class: `SimilarityAPI`. Interface: `ISimilarityAPI`. Function: `parseSearchResult`.

Every row below exports both the type and the corresponding schema:

| Type | Schema |
| --- | --- |
| `UseCase` | `useCaseSchema` |
| `Modality` | `modalitySchema` |
| `WeightStep` | `weightStepSchema` |
| `MatchLabel` | `matchLabelSchema` |
| `SortMode` | `sortModeSchema` |
| `FeatureState` | `featureStateSchema` |
| `PresetName` | `presetNameSchema` |
| `EntityGranularity` | `entityGranularitySchema` |
| `TherapyGranularity` | `therapyGranularitySchema` |
| `PhenotypeMode` | `phenotypeModeSchema` |
| `MolecularKind` | `molecularKindSchema` |
| `AgeBand` | `ageBandSchema` |
| `VerificationStatus` | `verificationStatusSchema` |
| `Recist` | `recistSchema` |
| `Warning` | `warningSchema` |
| `Weights` | `weightsSchema` |
| `CodeDisplay` | `codeDisplaySchema` |
| `Resources` | `resourcesSchema` |
| `ProfileSettings` | `profileSettingsSchema` |
| `SearchRequest` | `searchRequestSchema` |
| `Preset` | `presetSchema` |
| `SimilarityConfig` | `similarityConfigSchema` |
| `QueryFeature` | `queryFeatureSchema` |
| `MolecularFeature` | `molecularFeatureSchema` |
| `MolecularMatch` | `molecularMatchSchema` |
| `MtbEntityDetail` | `mtbEntityDetailSchema` |
| `MtbMolecularDetail` | `mtbMolecularDetailSchema` |
| `BiomarkerPart` | `biomarkerPartSchema` |
| `MtbBiomarkerDetail` | `mtbBiomarkerDetailSchema` |
| `TherapyCode` | `therapyCodeSchema` |
| `MtbTherapyDetail` | `mtbTherapyDetailSchema` |
| `ClinicalPart` | `clinicalPartSchema` |
| `MtbClinicalDetail` | `mtbClinicalDetailSchema` |
| `RdClinicalDetail` | `rdClinicalDetailSchema` |
| `PhenotypeTermMatch` | `phenotypeTermMatchSchema` |
| `RdPhenotypeDetail` | `rdPhenotypeDetailSchema` |
| `GenotypeVariant` | `genotypeVariantSchema` |
| `RdGenotypeDetail` | `rdGenotypeDetailSchema` |
| `RdDiagnosisDetail` | `rdDiagnosisDetailSchema` |
| `ModalityDetail` | `modalityDetailSchema` |
| `ModalityResult` | `modalityResultSchema` |
| `MtbSummary` | `mtbSummarySchema` |
| `RdSummary` | `rdSummarySchema` |
| `PatientSummary` | `patientSummarySchema` |
| `ResultRow` | `resultRowSchema` |
| `LabelCounts` | `labelCountsSchema` |
| `Pool` | `poolSchema` |
| `MtbOverview` | `mtbOverviewSchema` |
| `CountedCode` | `countedCodeSchema` |
| `RdOverview` | `rdOverviewSchema` |
| `Overview` | `overviewSchema` |
| `ResponseHeader` | `responseHeaderSchema` |
| `IndexPatientView` | `indexPatientViewSchema` |
| `SearchResult` | `searchResultSchema` |
| `BiomarkerSwitches` | `biomarkerSwitchesSchema` |
| `ClinicalSwitches` | `clinicalSwitchesSchema` |
| `CandidatePools` | `candidatePoolsSchema` |
| `FeatureStates` | `featureStatesSchema` |
| `UnscoredFeature` | `unscoredFeatureSchema` |
| `ExclusionConflict` | `exclusionConflictSchema` |
| `LastRecommendation` | `lastRecommendationSchema` |
| `BestResponse` | `bestResponseSchema` |
| `RdDiagnosisSummary` | `rdDiagnosisSummarySchema` |
| `IndexPatient` | `indexPatientSchema` |
| `ResponseCounts` | `responseCountsSchema` |
| `ModalityResults` | `modalityResultsSchema` |

## Contract choices and deviations

1. The spec names the outer response fields but does not give a complete JSON document for several nested containers. This implementation uses `row.modalities`, `pool.entries`, `pool.tau`, `pool.tieOverflow`, `pool.outsideCounts`, flat label counts plus `counts.checked`, and `resources.{roleTable,icd10Blocks,hpo,hgnc}`. Config uses `steps`, a modality-name array and preset objects with `name`, `display`, settings and `sortMode`. These shapes are explicit in the exported schemas and fixtures.
2. Codes requiring display texts are `{code, display, system?}` objects, including molecular genes. Therapy codes carry `originalCodes`; clinical parts use `queryValue`, `candidateValue`, `s`, `used`; phenotype matches use `queryTerm`, `candidateTerm`, `commonAncestor`, `IC`. RD diagnosis summary entries each carry a coding-valued `verificationStatus`. The recommendation summary uses `issuedOn`, `medications` (display strings) and coding-valued `levelOfEvidence`; best response uses `code` and `date`. Patient summaries and overviews are shared unions without an additional wire discriminator; modality detail is the required nine-member discriminated union.
3. The brief's requested property “the bound is never below the score of any pool row” contradicts spec 6.2: B bounds **outside-pool** candidates. An exhausted pool can have tau=0 and B=0 while containing a perfect match with S=1. The implementation and randomised property test follow the normative outside-pool guarantee; a regression test explicitly records this counterexample. No inflation of B to the pool maximum was introduced.
4. Zod was installed in the monorepo but was not a declared dependency of http-kit. Added the existing `^4.6.7` dependency there and regenerated only that workspace dependency entry in the root `package-lock.json`. This root build-metadata change uses design section 3's build-file exception; `WP-REPORT.md` is the separately required root deliverable. No package versions or release metadata changed.

## Verification

Node v26.14.0. `npm ci` ran first and passed.

Required final gate (all passed):

```sh
npm run build --workspace=packages/kit && npm run build --workspace=packages/http-kit
npm run test --workspace=packages/kit && npm run test --workspace=packages/http-kit
npx eslint packages/kit packages/http-kit
```

- kit: 3 test files, 14 tests passed.
- http-kit: 19 test files, 165 tests passed.
- Both JavaScript bundles and TypeScript declaration builds passed; ESLint reported no errors or warnings.
- Additional fixture-loader check passed: `SIMILARITY_FIXTURES_EXTRA=./test/fixtures/similarity npm run test --workspace=packages/http-kit` (174 tests, including the second directory pass).

## Open integration points

No implementation work remains in W0b. Backend-generated vectors were not supplied in this worktree; the external-fixture hook is ready to validate them. The backend work package should reconcile the nested-container choices above against its JSON writers before UI integration. No gateway/live-service, UI or clinical validation is claimed. No remote repository operations were performed.

# W0b-fix — Generic portal similarity data layer

Implemented the generic v0.2 transport model, strict/stripping schema factory, per-use-case summaries and overviews, metric query transport, isolated aggregator registries, descriptor-driven weighted aggregation/bounds/re-query, effective profiles and canonical request construction. The model follows JSON-Contract-v0.2 field by field; metric-specific extra objects are retained without interpretation.

The nine contract examples are copied unchanged. Two additional bundles have keys `config`, `view`, `result`: `unseen-total.json` exercises all requested controls, visibility settings, unknown icon/control kinds, custom labels and a warning; `unseen-empty.json` exercises a non-exhaustive metric with empty modalities and candidate-level explanations. W7 can copy these files unchanged.

## Public signatures

All similarity additions are available through each package root.

```ts
createSimilaritySchemas({ summary?, overview?, strict? })
// returns config, indexPatientView, searchRequest, searchResult, plus named nested schemas
parseSimilarityConfig(json: unknown)
parseIndexPatientView(json: unknown)
parseSearchRequest(json: unknown)
parseSearchResult(json: unknown)
new SimilarityAPI({ client, useCase })
getConfig(): Promise<SimilarityConfig>
getIndexPatient(patientId: string, metric?: string): Promise<IndexPatientView>
search(request: SearchRequest): Promise<SearchResult>

createAggregatorRegistry(): AggregatorRegistry // register(a), get(kind)
weightedSumAggregator: Aggregator
effectiveProfile(descriptor, presetId, overrides, presetFeatureStates, filters): KitProfile
rerank<T extends KitRow>(pool: KitPool<T>, profile, descriptor, aggregator): T[]
buildSearchRequest({ contract?, useCase, indexPatientId, descriptor, profile,
                     filters?, queryFeatures, afterPresetChange? })
```

Aggregator declares kind, aggregate(row, profile, descriptor), needsRequery(prev, next, result, descriptor) and optional bound(pool, profile, descriptor). Only WEIGHTED_SUM is built in; METRIC_TOTAL and unknown kinds retain server aggregates and always request fresh results. Registries have no module state. The exported interfaces live in types.ts to satisfy repository declaration-location lint rules.

Effective profiles use parameter/filter declaration order, preserve explicit false/zero, canonicalise STRING_LIST values and feature-state order, and apply patient-specific preset states unless explicitly overridden. The five arguments do not include config limits: supply overrides.limit from config.limits.defaultLimit (the contract default is 50). The request builder knows queryFeatures and additionally removes states for unknown ids. Consumers adopt result.request after every response. Preset/metric changes use afterPresetChange to produce the preset request form.

Re-ranking updates weighted fields, filters minLabel, sorts using descriptor label ranks/preset mode, uses code-point patient-id ties, cuts at limit and assigns ranks from 1. Input explanations, summaries, labels, s/g and assessability are preserved. Bounds apply to candidates outside the union pool; they need not bound pool rows. An exhausted list has tau=0 and its pool can contain a perfect match. This follows spec 6.2 rather than the old brief's incorrect pool-row wording.

## Exported names

These lists enumerate similarity additions; unrelated existing package exports remain unchanged.

### kit

`Aggregator`, `AggregatorRegistry`, `KitDescriptor`, `KitModalityScore`, `KitParameter`, `KitPool`, `KitProfile`, `KitProfileOverrides`, `KitRequestInput`, `KitResult`, `KitRow`, `buildSearchRequest`, `canonicalSimilarityFeatureStates`, `compareSimilarityIds`, `createAggregatorRegistry`, `effectiveProfile`, `labelRank`, `rerank`, `similarityJsonEqual`, `similaritySortMode`, `sortKey`, `weightedSumAggregator`.

### http-kit

`AgeBand`, `Aggregation`, `AggregationKind`, `BestResponse`, `CodeCount`, `Coded`, `Constraint`, `ConstraintKind`, `Counts`, `DiagnosisCode`, `DiagnosisSystem`, `EffectiveProfile`, `EnabledWhen`, `Explanation`, `Fact`, `FeatureRef`, `FeatureState`, `FeatureStateSpec`, `GeneCount`, `ISimilarityAPI`, `IndexPatientView`, `Label`, `LabelTone`, `LastRecommendation`, `Limits`, `Match`, `MetricDescriptor`, `Modality`, `ModalityScale`, `ModalityScore`, `MtbSimilarityOverview`, `MtbSimilaritySummary`, `Note`, `NoteTone`, `Overview`, `ParameterKind`, `ParameterOption`, `ParameterSpec`, `Pool`, `PoolList`, `Preset`, `QueryFeature`, `RdSimilarityOverview`, `RdSimilaritySummary`, `Relation`, `RelationTone`, `Resources`, `ResponseCounts`, `Row`, `ScaleKind`, `SearchRequest`, `SearchResult`, `SimilarityAPI`, `SimilarityConfig`, `SortMode`, `StatusCounts`, `Summary`, `UseCase`, `Visibility`, `Warning`, `WeightedSumPool`, `ageBandSchema`, `aggregationKindSchema`, `aggregationSchema`, `bestResponseSchema`, `canonicalFeatureStateSchema`, `codeCountSchema`, `codedSchema`, `constraintKindSchema`, `constraintSchema`, `countsSchema`, `createSimilaritySchemas`, `diagnosisCodeSchema`, `diagnosisSystemSchema`, `effectiveProfileSchema`, `enabledWhenSchema`, `explanationSchema`, `extraSchema`, `factSchema`, `featureRefSchema`, `featureStateSchema`, `featureStateSpecSchema`, `featureStatesSchema`, `geneCountSchema`, `indexPatientViewSchema`, `labelSchema`, `labelToneSchema`, `lastRecommendationSchema`, `limitsSchema`, `matchSchema`, `metricDescriptorSchema`, `modalityScaleSchema`, `modalitySchema`, `modalityScoreSchema`, `mtbSimilarityOverviewSchema`, `mtbSimilaritySummarySchema`, `noteSchema`, `noteToneSchema`, `parameterKindSchema`, `parameterOptionSchema`, `parameterSpecSchema`, `parameterValuesSchema`, `parseIndexPatientView`, `parseSearchRequest`, `parseSearchResult`, `parseSimilarityConfig`, `poolListSchema`, `poolSchema`, `presetSchema`, `queryFeatureSchema`, `rdSimilarityOverviewSchema`, `rdSimilaritySummarySchema`, `relationSchema`, `relationToneSchema`, `resourcesSchema`, `responseCountsSchema`, `rowSchema`, `scaleKindSchema`, `searchRequestSchema`, `searchResultSchema`, `similarityConfigSchema`, `similarityOverviewSchema`, `similaritySchemas`, `similaritySummarySchema`, `sortModeSchema`, `statusCountsSchema`, `strictSimilaritySchemas`, `useCaseSchema`, `visibilitySchema`, `warningSchema`, `weightedSumPoolSchema`.

## Review disposition

Numbering refers to the fix lists of reviews/W0b-judge-contract.md and reviews/W0b-judge-quality.md. Each item is recorded below. Superseded items identify the replacing binding section; no retained blocker or major remains open.

### Contract review

| Item | Status | Resolution / replacing section |
| --- | --- | --- |
| 1 | Done | Kept declared zod dependency and existing committed lock entry; npm ci passed first. |
| 2 | Done | Both package-root barrel chains retain similarity exports. |
| 3 | Done | createSimilaritySchemas supplies strict and stripping variants per addendum 6.1 and contract 6.2; correct nullability, free contract strings and numeric types. |
| 4 | Superseded | Contract 1.3/1.8: metric identifiers and descriptor kinds are open; current closed enums remain strict. |
| 5 | Superseded | Contract 2.2–2.5/6.2: descriptor-dependent maps use open string keys, not fixed modality sets. |
| 6 | Done | Coded has only code and display. |
| 7 | Superseded | Contract 2.2/2.3: resources is a string-to-string map. |
| 8 | Superseded | Decision 3 and contract 2.2/2.4 replace switches and pools with parameter values. |
| 9 | Done | Open label-count maps; ResponseCounts and StatusCounts require all closed code keys (contract 2.5/2.8). |
| 10 | Superseded | Contract 2.2: generic config with descriptors, filters, constraints and limits. |
| 11 | Superseded | Contract 2.2: Preset uses values, labels and hasDefaultFeatureStates. |
| 12 | Superseded | Contract 2.2/3.1 puts defaults in ParameterSpec and config limits. |
| 13 | Superseded | Contract 2.4 defines the new request; optional members are nullish for reading. |
| 14 | Superseded | Contract 2.3 replaces EffectiveRequest with EffectiveProfile. |
| 15 | Superseded | Contract 2.3 QueryFeature has nullable modality/group/extra and active/settable. |
| 16 | Done | Warning has required code, text and items (contract 2.3). |
| 17 | Done | Counts has checked, nullable eligible, returned and nullable byLabel (contract 2.5). |
| 18 | Done | Pool has full rows, outsideByLabel and free aggregation; named WeightedSumPool/PoolList schemas (contract 2.5). |
| 19 | Done | Rows use ordered modality arrays, nullable C/explanation and generic summary (contract 2.5). |
| 20 | Superseded | Contract 2.5 replaces detail with Explanation and makes step/w/contribution nullable. |
| 21 | Superseded | Decision 3 and contract 1.8/2.6/4.6: molecular details are metric-owned extra, retained verbatim. |
| 22 | Superseded | Contract 2.6/4.6: biomarker comparisons use Explanation and metric-owned extra. |
| 23 | Superseded | Contract 2.6/4.6: therapy details are metric-owned extra, not a generic TherapyItem schema. |
| 24 | Superseded | Contract 2.6/4.6: clinical comparisons use Explanation facts and metric-owned extra. |
| 25 | Superseded | Contract 2.6/4.6: phenotype details are metric-owned extra. |
| 26 | Superseded | Contract 2.6/4.6: genotype details are metric-owned extra. |
| 27 | Superseded | Contract 2.6/4.6: diagnosis details are metric-owned extra. |
| 28 | Done | Contract 2.7 summary/supporting schemas, with other-use-case members null in per-use-case schemas. |
| 29 | Done | Contract 2.8 overview/supporting count schemas without arbitrary array maxima. |
| 30 | Done | Contract 2.3 IndexPatientView, including metric/presetFeatureStates and no overview. |
| 31 | Done | Contract 2.5 SearchResult, including generic nullable overview/pool. |
| 32 | Superseded | Decision 3 and contract 1.8/2.6 remove the generic Detail discriminator; extra is a free object. |
| 33 | Done | All four production parse helpers exported. |
| 34 | Done | Schema-derived aliases and generic responses; old fixed types removed. Contract 2/addendum 6.1 replace the requested v0 alias list. |
| 35 | Done | BaseAPI transport/error behavior and encoded patient ids retained; optional metric query per addendum 6.1. |
| 36 | Done | Kit* structural subsets accept wire models, arrays and outsideByLabel without conflicting public names (addendum 6.2). |
| 37 | Done | WEIGHTED_SUM aggregates in descriptor modality order with one division (contract 1.5). |
| 38 | Done | rerank preserves payloads, updates weighted fields/ranks, filters minLabel and cuts at limit. |
| 39 | Done | Bound reads aggregation.lists by modality in descriptor order; null or missing tau becomes 1. |
| 40 | Done | Re-query uses descriptor poolListSize, preset sortMode and label ranks; no preset-name fallback. |
| 41 | Superseded | Addendum 6.2 explicitly removes toKitPool/toKitProfile; transport fits Kit* directly, proved by type tests. |
| 42 | Superseded | Decision 45/addendum 6.2 require five arguments; descriptor/filter defaults and patient-specific states are applied; adopt result.request. |
| 43 | Superseded | Addendum 6.1 requires exact copies of all nine v0.2 examples instead of extending old v0 fixtures. Exact arithmetic/order reproduction remains tested. |
| 44 | Done | Bundled/external fixtures parse strictly, compare sorted value trees, and retain every object member sequence. |
| 45 | Done | Free contract strings accepted; wrong closed enums and Warning.code JSON type rejected. DetailType checks superseded by contract 1.8/2.6. |
| 46 | Done | Unbounded scores accepted; missing required nullable fields fail both variants. Old switch/weight-map tests superseded by contract 2.4. |
| 47 | Done | Both default result fixtures reproduce order and exact S/C/modality values; direct assignability replaces adapters per addendum 6.2. |
| 48 | Done | Array-based Explanation paths tested for production stripping and strict rejection, including nested summary and overview objects. |
| 49 | Done | Array/pool helpers, minLabel, M12 null tau, 200/201 overflow and changed descriptor threshold tested; seeded generator retained. |
| 50 | Done | Random universe/pool property and exhausted-list counterexample retained; bound applies only to outside candidates. |
| 51 | Done | This report replaces the previous report, lists exports and records current verification. |

### Quality review

| Item | Status | Resolution / replacing section |
| --- | --- | --- |
| 1 | Done | Model/fixtures replaced field by field with v0.2. Old field prescriptions superseded by decision 3 and contract 2. |
| 2 | Done | contract is z.string(); alternate values parse. |
| 3 | Superseded | Decision 3/contract 2.2–2.5 replaces fixed weights maps with descriptor parameters and array modality scores. |
| 4 | Done | Five-argument defaults/presets/overrides/filters/patient states implemented; old switch-specific defaults superseded by addendum 6.2. |
| 5 | Done | Sort mode comes from the descriptor preset; no fixed preset names. |
| 6 | Done | One private weights helper shares total-weight validation between aggregate and bound; rerank delegates rather than duplicating W. |
| 7 | Done | Redundant object-literal spread removed. |
| 8 | Done | Fixed unions/constants removed; Kit* structural types and prefixed utilities avoid http-kit collisions. |
| 9 | Done | Seeded universes build top-score/top-modality union pools before testing every outside candidate under new weights. |
| 10 | Done | M1–M10 and R1–R9 independently named; invalid weights checked separately. |
| 11 | Done | Tests split into rank, bound, profile and aggregator files under similarity/. |
| 12 | Done | Independent reference S/C and sort computation checks poisoned stored aggregates, both modes, reversed input and zero-step independence. |
| 13 | Done | Nested schemas declared before composition; no shape/unwrap-derived exports. |
| 14 | Done | Four parse helpers exported and exercised; strict fixture parsing uses the factory per addendum 6.1. |
| 15 | Done | Export names, contract statement and verification updated. |

Optional graft suggestions are covered by the four parse helpers, integrated filtering/cut, direct aggregator re-query checks, LABEL/outside/overflow property tests and named R2/R9 cases. No convenience adapter/wrapper was added because the new API works directly on transport-shaped values.

## Verification

Node 26.14.0. npm ci ran first and passed. Required gate passed:

```sh
npx nx run-many -t build --projects=@dnpm-dip/kit,@dnpm-dip/http-kit
npm run test --workspace=packages/kit && npm run test --workspace=packages/http-kit
npx eslint packages/kit packages/http-kit
```

- Both JavaScript and declaration builds passed.
- kit: 6 test files, 42 tests passed.
- http-kit: 20 test files, 166 tests passed, including a tsc type-test file with no type errors. Vitest typechecking is enabled for the dedicated .test-d.ts fixture so the assignability proof runs during the required test command.
- ESLint: no errors or warnings.
- Extra-fixture hook: SIMILARITY_FIXTURES_EXTRA set to the absolute bundled-fixture directory with the http-kit test command passed (178 tests, no type errors); every external fixture receives the same strict/deep-equality/member-order checks.
- git diff --check passed. The nine copied examples remain byte-identical to their source files.

## Scope and open points

The existing zod ^4.6.7 dependency and matching root package-lock.json entry were already committed in this worktree; both are retained unchanged, so no additional lockfile diff is needed. No dependencies or release metadata changed. Only packages/kit, packages/http-kit and the explicitly required root WP-REPORT.md are changed. This report is the root-path exception required by implementation design section 3 and the brief. No remote operations were performed.

No W0b-fix work remains open. W7 owns workspace rendering, store behavior and the remaining portal proof in decision 6.3; its inputs and extension points are provided here. No backend, gateway or UI validation is claimed.

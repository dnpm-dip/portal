# W0b-fix2 report

## Changes

All seven findings assigned to the portal data layer in F-portal-data.md are addressed, including F-gate section 1b, section 2 and the portal items assigned to W0b-fix2 in section 3.

| Finding | Change and regression coverage |
| --- | --- |
| portal#1 | Required parameter visibility; hidden overrides ignored for metric parameters and filters, using preset value or default. Request construction omits hidden values even from a manually changed profile. Tests assert preset/default resolution and the exact serialized request. The effectiveProfile doc comment cites decision 31. |
| portal#2 | Fixture type selected by content: bundle, config, index view, result, request, then filename-bearing error. MTB/RD prefixes select use-case schemas; unprefixed individual files use strict generic schemas; bundles select use-case schemas by config.useCase. Equality and member-order checks retained. A fixture-free in-memory generic result under x.json covers arbitrary summary/overview; renamed cases cover every dispatch branch. |
| portal#3 | Missing overrides.limit throws the exact required RangeError; callers must supply the configured default or applied limit. Tests cover a non-50 limit and the missing-limit error. |
| portal#4 | needsRequery returns true for RangeError during outside-candidate/rerank/bound computation. Tests cover all-zero, out-of-range, negative and fractional steps with relevant outside candidates. Aggregate and bound still reject invalid vectors. |
| portal#5 | Custom aggregators update non-null steps from WEIGHT_STEP parameters. Scores merge by modality id against descriptor order. Test reverses row modalities and checks distinct weights/contributions and preserved null step. |
| portal#6 | Weighted aggregation reads evidence g. Test deliberately makes g differ from display score s and checks scores/contributions. Existing helpers already provide both fields. |
| portal#7 | Exported weightedSumAggregator frozen. Aggregate/bound calculations use local functions without reading methods back from the exported object. Tests reject mutation and verify requery behavior remains independent of registry-entry method mutation. |

## Interface changes

- KitParameter now requires visibility: string. Use the transport visibility values USER, ADVANCED or HIDDEN; the kit subset remains an open string type. ParameterSpec remains structurally assignable, confirmed by the http-kit type test.
- effectiveProfile keeps its five-argument signature and KitProfileOverrides type. Omitting limit is now a runtime error. Hidden parameter overrides are ignored and never serialized by buildSearchRequest.
- No exported names added or removed. weightedSumAggregator is frozen at runtime; registries continue to own their built-in entries.

## effectiveProfile integration contract

```ts
effectiveProfile(
    descriptor: KitDescriptor,
    presetId: string,
    overrides: KitProfileOverrides,
    presetFeatureStates: Record<string, Record<string, string>>,
    filters: readonly KitParameter[],
): KitProfile

type KitProfileOverrides = Partial<Omit<KitProfile, 'metric' | 'preset'>>;
// Exact expanded argument shape:
{
    parameters?: Record<string, unknown>;
    featureStates?: Record<string, string>;
    minLabel?: string;
    limit?: number;
}
```

Although optional in the published Partial type, limit must be defined at runtime. Otherwise the function throws RangeError('effectiveProfile: overrides.limit is required (config.limits.defaultLimit or the applied limit)'). Pass config.limits.defaultLimit on initial load, then the applied limit. Parameter values must be nested under parameters, not spread at the top level. Neither metric nor preset belongs inside overrides.

For example:

```ts
const profile = effectiveProfile(
    descriptor,
    view.defaultPreset,
    {
        parameters: draft.parameters,
        featureStates: draft.featureStates,
        minLabel: draft.minLabel,
        limit: config.limits.defaultLimit,
    },
    view.presetFeatureStates,
    config.filters,
);
```

Visible parameter/filter precedence is overrides.parameters[id], preset.values[id], then default; undefined values are skipped. Hidden values use only preset.values[id] then default. STRING_LIST values are deduplicated and sorted by code point. featureStates uses the supplied map (including an empty map), otherwise the preset's patient-dependent map, otherwise {}; only MUST/IGNORE survive in canonical order. minLabel defaults to descriptor.defaultMinLabel. Adopt result.request after every response. On a preset change, omit old parameter and feature-state overrides and use buildSearchRequest with afterPresetChange: true.

## Verification

- npm ci: passed before implementation.
- npx nx run-many -t build --projects=@dnpm-dip/kit,@dnpm-dip/http-kit: passed for both projects.
- npm run test --workspace=packages/kit: passed, 6 files / 51 tests.
- npm run test --workspace=packages/http-kit: passed, 20 files / 172 tests, no type errors.
- npx eslint packages/kit packages/http-kit: passed.
- git diff --check: passed before commit.

All 11 bundled fixtures retain strict round-trip equality and member order. The external fixture hook remains available through SIMILARITY_FIXTURES_EXTRA. The ten generated Scala fixture files are not included in this worktree, so this run does not claim an external Scala-fixture I0 result. The new in-memory test covers the previously failing generic summary/overview shapes without depending on external fixture generation.

## Deviations and open points

No design deviations. All seven portal findings have regression coverage. The required root WP-REPORT.md replacement is treated as the sole exception to the brief's instruction to touch only the two packages and package-lock.json. No lockfile or dependency changes were needed. No files outside the worktree were changed; binding documents and reviews were read from the supplied docs root. No push or GitHub access was performed.

Open integration verification: run I0 with SIMILARITY_FIXTURES_EXTRA pointing to the ten Scala-generated fixtures after the Scala contract#2 fixture update is available. No remaining portal implementation findings.

## Exported names

Complete named-export inventory from the package-root TypeScript barrels (types and runtime values), including pre-existing exports. Each package also exports its package.json subpath. The testing entry is listed separately. Generated by resolving barrel exports with the TypeScript compiler API.

### @dnpm-dip/kit

`Aggregator`, `AggregatorRegistry`, `HSL`, `KitDescriptor`, `KitModalityScore`, `KitParameter`, `KitPool`, `KitProfile`, `KitProfileOverrides`, `KitRequestInput`, `KitResult`, `KitRow`, `ObjectLiteral`, `RGB`, `URLQueryRecord`, `URlQueryRecordScalarValue`, `buildSearchRequest`, `canonicalSimilarityFeatureStates`, `clone`, `compareSimilarityIds`, `createAggregatorRegistry`, `debounce`, `effectiveProfile`, `generateRandomColorTuple`, `getColorInRange`, `hasOwnProperty`, `hexToRgb`, `hslToRgb`, `isObject`, `labelRank`, `rerank`, `rgbToHex`, `serializeURLQueryRecord`, `similarityJsonEqual`, `similaritySortMode`, `sortKey`, `template`, `weightedSumAggregator`.

### @dnpm-dip/http-kit

`APIClientErrorIssueSeverity`, `AgeBand`, `Aggregation`, `AggregationKind`, `BestResponse`, `CodeCount`, `CodeRecord`, `CodeSystem`, `CodeSystemAPI`, `CodeSystemConcept`, `Coded`, `Coding`, `CodingGroup`, `ConceptCount`, `ConceptCountValue`, `ConceptsCount`, `ConnectionPeer`, `ConnectionPeerStatus`, `Constraint`, `ConstraintKind`, `Counts`, `DiagnosisCode`, `DiagnosisSystem`, `Distribution`, `DistributionConceptsCount`, `DistributionNested`, `DistributionNestedElements`, `DistributionQuantities`, `EffectiveProfile`, `EnabledWhen`, `Explanation`, `ExternalId`, `ExternalReference`, `Fact`, `FeatureRef`, `FeatureState`, `FeatureStateSpec`, `GeneAlterationReference`, `GeneCount`, `HGVS_CODE_REGEX`, `HTTPClient`, `HTTPClientErrorIssue`, `HTTPClientErrorPayload`, `HTTPClientOptions`, `History`, `ICodeSystemAPI`, `IHTTPClient`, `IPreparedQueryAPI`, `IQueryAPI`, `ISimilarityAPI`, `ISiteAPI`, `IValidationAPI`, `IValueSetAPI`, `IndexPatientView`, `InternalReference`, `KeyValueChildrenRecord`, `KeyValueRecord`, `KeyValueRecords`, `Label`, `LabelTone`, `LastRecommendation`, `Limits`, `LogicalOperator`, `Match`, `MetricDescriptor`, `MinMaxRange`, `Modality`, `ModalityScale`, `ModalityScore`, `MtbSimilarityOverview`, `MtbSimilaritySummary`, `Note`, `NoteTone`, `Overview`, `ParameterKind`, `ParameterOption`, `ParameterSpec`, `Patient`, `PatientFilter`, `PatientFilterAgeRange`, `PatientFilterGender`, `PatientFilterSite`, `PatientFilterVitalStatus`, `PatientInsurance`, `PatientMatchBase`, `Period`, `Pool`, `PoolList`, `PreparedQuery`, `PreparedQueryAPI`, `PreparedQueryCreate`, `PreparedQueryUpdate`, `Preset`, `Quantities`, `Quantity`, `QueryAPI`, `QueryBase`, `QueryCriteriaOperator`, `QueryFeature`, `QueryRequestMode`, `QuerySummaryBase`, `QuerySummaryDemographics`, `RdSimilarityOverview`, `RdSimilaritySummary`, `Reference`, `Relation`, `RelationTone`, `ResourceCollectionEventsType`, `ResourceCollectionLoadMeta`, `ResourceCollectionResponse`, `ResourceCollectionSortDirection`, `ResourceRecordEventsType`, `ResourceRecordResponse`, `Resources`, `ResponseCounts`, `Row`, `ScaleKind`, `SearchRequest`, `SearchResult`, `SimilarityAPI`, `SimilarityConfig`, `SiteAPI`, `SiteResponse`, `SortMode`, `StatusCounts`, `Summary`, `UseCase`, `ValidationAPI`, `ValidationReport`, `ValidationReportInfo`, `ValidationReportIssue`, `ValueSet`, `ValueSetAPI`, `ValueSetCoding`, `Visibility`, `Warning`, `WeightedSumPool`, `ageBandSchema`, `aggregationKindSchema`, `aggregationSchema`, `bestResponseSchema`, `buildCodingsRecord`, `canonicalFeatureStateSchema`, `codeCountSchema`, `codedSchema`, `constraintKindSchema`, `constraintSchema`, `countsSchema`, `createSimilaritySchemas`, `defineResourceCollectionEvents`, `defineResourceRecordEvents`, `diagnosisCodeSchema`, `diagnosisSystemSchema`, `effectiveProfileSchema`, `enabledWhenSchema`, `explanationSchema`, `extraSchema`, `extractAPIClientErrorIssues`, `extractCodeFromCodingsRecord`, `factSchema`, `featureRefSchema`, `featureStateSchema`, `featureStateSpecSchema`, `featureStatesSchema`, `geneCountSchema`, `indexPatientViewSchema`, `isAPIClientErrorPayload`, `isCoding`, `isCodingGroup`, `isConceptCount`, `isDistributionQuantities`, `isMinMaxRange`, `labelSchema`, `labelToneSchema`, `lastRecommendationSchema`, `limitsSchema`, `matchSchema`, `metricDescriptorSchema`, `modalityScaleSchema`, `modalitySchema`, `modalityScoreSchema`, `mtbSimilarityOverviewSchema`, `mtbSimilaritySummarySchema`, `noteSchema`, `noteToneSchema`, `parameterKindSchema`, `parameterOptionSchema`, `parameterSpecSchema`, `parameterValuesSchema`, `parseIndexPatientView`, `parseSearchRequest`, `parseSearchResult`, `parseSimilarityConfig`, `poolListSchema`, `poolSchema`, `presetSchema`, `queryFeatureSchema`, `rdSimilarityOverviewSchema`, `rdSimilaritySummarySchema`, `relationSchema`, `relationToneSchema`, `resourcesSchema`, `responseCountsSchema`, `rowSchema`, `scaleKindSchema`, `searchRequestSchema`, `searchResultSchema`, `serializeCoding`, `similarityConfigSchema`, `similarityOverviewSchema`, `similaritySchemas`, `similaritySummarySchema`, `sortModeSchema`, `statusCountsSchema`, `strictSimilaritySchemas`, `stringifyResourceCollectionMeta`, `toCoding`, `toCodingGroup`, `transformConceptToFormSelectOption`, `transformFormSelectOptionsToCodings`, `useCaseSchema`, `visibilitySchema`, `warningSchema`, `weightedSumPoolSchema`.

### @dnpm-dip/http-kit/testing

`FakeClient`, `FakeClientOptions`, `FakeHandler`, `FakeHandlerMap`, `FakeRequest`, `RouteMatch`, `createFakeClient`, `fakeResponse`, `matchRoute`.

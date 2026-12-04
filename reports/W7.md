# W7: generic similarity workspace

## Delivered

Implemented the generic similarity workspace in `packages/vue`, with six light/dark modality colour tokens in `packages/theme/src/index.css`. The workspace consumes descriptors, index views and search results without naming metric, preset, parameter, modality or label ids. The approved closed icon-key map is the sole identifier mapping. German interface chrome uses portal cards, utility classes, explicit vuecs buttons/icons and native accessible form elements; server labels, descriptions, legends, warnings and explanation texts are retained.

The app installer provides a fresh similarity registry before installing the setup store. Registry maps, availability caches, pending probes and selected metrics are scoped to the app/store, with no mutable module state. The testing mount harness already calls this installer and therefore receives an independent registry on every mount.

The store accepts API objects as arguments, coalesces availability and local-site probes, validates configs and rejects incompatible contract strings. Permanent config failures (403, 404, invalid body or contract) are cached; transient failures are not. Entry visibility additionally checks the patient's managing site against the local site, with no permission check. Reset clears caches, remembered metrics and state, and invalidates pending responses.

Changes to metric, preset, feature states, minimum label, limit, filters or non-weight parameters request fresh results. Only a WEIGHT_STEP change can use the registered aggregator's `needsRequery`; local results come from kit `rerank`. An old pool cannot be used while another part of the profile differs from its applied response. Invalid weight-vector RangeError is treated as requiring a request. Both index-view and search calls retry HTTP 503 at most five times, one second apart. Request generations ensure the latest action wins, including metric changes, local changes and reset. Responses are parsed, checked for contract `v0.2`, and their effective request replaces the profile. Metric changes retain the limit, use the new view's default preset and minimum label, and drop old overrides. Preset changes drop old parameters and feature states. Requests use kit `buildSearchRequest` and transport parsing; hidden parameters cannot be set or serialized. Descriptor and adapter constraints block requests and show their server texts; MUST limits count the entire profile map.

## Public registry API

Exported from `@dnpm-dip/vue`:

```ts
createSimilarityRegistry(): SimilarityRegistry
installSimilarityRegistry(app: App): SimilarityRegistry
injectSimilarityRegistry(app?: App): SimilarityRegistry

type SimilarityRendererKey = {
    metricId: string;
    version: string; // exact version or '*'
    modality: string; // exact modality or '*'
};

// SimilarityRegistry members:
aggregators.register(aggregator: Aggregator): void
aggregators.get(kind: string): Aggregator
controls.register(kind: string, component: Component): void
controls.get(kind: string): Component
renderers.register(key: SimilarityRendererKey, component: Component): void
renderers.find(metricId: string, version: string, modality: string | null): Component | undefined

defineSimilarityRenderer(schema: z.ZodType, component: Component): Component
similarityIcon(key: string): string
similarityColor(index: number): string
vertexOf(step, maxStep, axisIndex, axisCount, radius): { x: number; y: number }
stepFromPoint(x, y, maxStep, axisIndex, axisCount, radius): number
```

All duplicate registrations throw. Aggregators come from kit `createAggregatorRegistry`, with WEIGHTED_SUM built in and server-only behavior for unknown kinds. Built-in controls: WEIGHT_STEP, ENUM, BOOLEAN, INTEGER and NUMBER. Unknown kinds and STRING_LIST use the read-only fallback. Registered controls receive `{spec, value, disabled}` and emit `update:value`.

Renderer precedence is exact metric/version/modality, wildcard version for that modality, exact version/wildcard modality, then both wildcards. Candidate-level lookup considers wildcard modality only. Renderers receive `{explanation, descriptor, row, modality}`; modality is null for the candidate level. Add-ons can use `defineSimilarityRenderer(extraSchema, component)` to validate `explanation.extra` with their own zod schema and automatically show the generic explanation on failure. A directly registered renderer can perform its own check and render `DSimilarityGenericExplanation` or the supplied `fallback` slot.

Add-on Nuxt plugin form:

```ts
{
    name: 'dnpm:similarity-<metricId>',
    dependsOn: ['dnpm:kit'],
    setup(nuxtApp) {
        const registry = injectSimilarityRegistry(nuxtApp.vueApp);
        // Register controls, aggregators and schema-checked renderers here.
    },
}
```

No existing public exports were removed. New exports include all components below, `SimilarityRegistry`, `SimilarityRendererKey`, the helpers above and the store installation/injection/types listed below.

## Components

All component names below are exported. Props use http-kit transport types where applicable. Events are listed with their payloads. An omitted event/slot entry means none.

| Component | Props | Events | Slots |
| --- | --- | --- | --- |
| DSimilarityWorkspace | api: ISimilarityAPI, useCase: UseCase, patientId: string | — | patient `{summary}`, overview `{overview, counts}`, summary `{row}` forwarded to rows and comparison |
| DSimilarityMetricPicker | metrics: MetricDescriptor[], value: string | update:value `(id)` | — |
| DSimilarityPresetPicker | descriptor, value: string, customised?: boolean | update:value `(id)` | — |
| DSimilarityParameterPanel | descriptor, parameters, filters?, filterConstraints?, queryAssessable?, constraintTexts? | update:parameter `(id, value)` | — |
| DSimilarityEqualizerColumn | spec: ParameterSpec, value: unknown, disabled?: boolean | update:value `(value)` | default below the tower |
| DSimilarityControlEnum | spec, value, disabled? | update:value `(value)` | — |
| DSimilarityControlBoolean | spec, value, disabled? | update:value `(boolean)` | — |
| DSimilarityControlNumber | spec, value, disabled? | update:value `(number)` | — |
| DSimilarityControlReadOnly | spec, value, disabled? | — | — |
| DSimilarityIndexStrip | descriptor, features: QueryFeature[], states | update:state `(featureId, FeatureState)` | — |
| DSimilarityRadar | descriptor, parameters, preset?: parameter map | update:parameter `(id, value)` | — |
| DSimilarityShareBar | descriptor, parameters | — | — |
| DSimilarityStatusBar | counts?, descriptor?, warnings, reason?, status?, message? | — | — |
| DSimilarityLabel | label?: Label | — | — |
| DSimilarityResultList | descriptor, rows: Row[] | compare `(row)` | summary `{row}` |
| DSimilarityResultRow | descriptor, row | compare `(row)` | summary `{row}` |
| DSimilarityExplanation | explanation, descriptor, row, modality?: string/null, rowMode?: boolean | — | supplies fallback to registered renderer |
| DSimilarityGenericExplanation | explanation, rowMode?: boolean | — | — |
| DSimilarityCompare | descriptor, row | close `()` | summary `{row}` |
| DSimilarityEntryButton | api, useCase, patientId, managingSite?: string / `{code}` / null | — | — |

The panel places weight towers and modality sub-controls from the descriptor, remaining controls and filters under “Weitere Einstellungen”, and advanced controls in a collapsed “Experten” group. Hidden controls are absent. `enabledWhen` disables a control without dropping its value. Towers support segments, arrow keys and Home/End; enum controls support arrows; numeric controls expose min/max/step. Radar geometry is generalised to the descriptor's modality count, with pointer capture, keyboard controls, dashed preset outline only when customised, and a text alternative. Radar and shares render only for WEIGHTED_SUM with at least three modalities. Shares use the descriptor's step weights.

Rows use descriptor labels, symbols, tone and scale. Non-assessable scores are hatched with text; missing scores show “nicht bewertet”; NONE scale has neither score number nor score bar. Contributions are separate from modality scores. Explanation chips filter `inRow`; comparison sections start with candidate-level “Gesamt”, then sort modalities by order with descriptor order as tie-breaker. Generic matches, facts and notes preserve their array order and contiguous group headings, including one-sided matches. Conflict markers include text. Comparison uses row data only, traps focus, closes on Escape and returns focus to the opener.

## Store API

Files follow `stores/query-session` under `src/stores/similarity-workspace/{module,install,singleton,types,index}.ts`.

```ts
createSimilarityWorkspaceStore({registry: SimilarityRegistry})
installSimilarityWorkspaceStore(app: App)
useSimilarityWorkspaceStore(pinia?: Pinia, app?: App): SimilarityWorkspaceStore
injectSimilarityWorkspaceStore(app?: App): SimilarityWorkspaceStoreDefinition
provideSimilarityWorkspaceStore(definition, app?: App)
hasSimilarityWorkspaceStore(app?: App): boolean
```

Injection key: `Symbol.for('SimilarityWorkspaceStore')`; setup store id: `similarityWorkspace`. State/getters: config, descriptor, view, profile (metric, preset, parameters, featureStates, minLabel, limit), minLabel, limit, applied, result, status, message, requeryReason, availability. Store types use Pinia `_Extract*FromSetupStore`.

Actions: `ensureConfig(api, useCase)`, `ensureLocalSite(siteApi, useCase)`, `isEntryVisible(useCase, managingSite?)`, `load(api, useCase, patientId)`, `setMetric(id)`, `setPreset(id)`, `setParameter(id, value)`, `setFeatureState(id, state)`, `setMinLabel(id)`, `setLimit(n)`, `apply()`, `reset()`. UseCase is the transport value MTB or RD; routes and site API paths use its lower-case form. The last search API stays in a closure.

## Verification

- `npm ci`: passed before implementation.
- `npx nx run-many -t build --projects=@dnpm-dip/kit,@dnpm-dip/http-kit,@dnpm-dip/vue`: passed, including Vue declaration compilation.
- `npm run test --workspace=packages/vue`: passed, 21 files / 193 tests.
- `npx eslint packages/vue`: passed with no findings.
- `git diff --check`: passed.

Added 74 tests in two suites covering G1.1–G1.8 and G1.11–G1.17. Capability-dependent cases run over MTB, RD, toy, unseen-total and unseen-empty. The nine contract examples and both unseen fixture bundles are copied byte-for-byte to `packages/vue/test/fixtures/similarity`. Tests cover complete workspace slots, metric rerendering, control fallback/registration, label scales and symbols, geometry, shares, feature cycling/MUST limit, preset resets, local/server requery rules, custom aggregators installed through the app registry, renderer schema fallback and specificity, independent mounts, exact JSON request strings matching the two contract request examples, cache/retry behavior, incompatible results, adopted profiles, overlapping responses, pending views and reset. G1.9/G1.10 remain W8/W11-owned as specified.

## Review notes and scope

F-gate section 4 W7 requirements are implemented: visibility is respected; hidden values are never set or sent; effectiveProfile receives nested overrides with the configured or retained limit; invalid weight RangeError requests fresh data; custom aggregators are registered without mutating the built-in aggregator. Regression tests exercise these paths, including the corrected data-layer rerank behavior.

No dependency, lockfile, release version or generated distribution changes are committed. The required root WP-REPORT.md replacement is the sole exception to the brief's package-path restriction. No files outside this worktree were edited. No push or GitHub access was performed.

No design deviations. The renderer validation helper is additive; direct renderers retain the specified component registration API. W8/W11 supply the use-case summary/overview components, pages and entry-button placement; W8 adds logout reset. Browser integration and G2 testing belong to later work packages. No W7 implementation open points.

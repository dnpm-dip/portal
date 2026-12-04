# W7-fix: similarity workspace review fixes

## Interface changes

- `DSimilarityCompare` now requires `patient: unknown` (`IndexPatientView.patient`) and provides a `patient` slot with `{ summary }`. Its existing `summary` slot retains `{ row }`. The two slots render under “Indexpatient” and “Vergleichsfall” in a two-column grid, each defaulting to “–”. `DSimilarityWorkspace` passes the patient and forwards its existing `patient` slot to the dialog. W8/W11 supply the use-case summary components in these slots; no candidate record fetch is needed.
- `ensureConfig`, `ensureLocalSite`, `isEntryVisible`, `load`, and the `useCase` props of `DSimilarityWorkspace` and `DSimilarityEntryButton` accept `UseCase | Lowercase<UseCase>` (`MTB`, `RD`, `mtb`, `rd`). Store boundaries normalize to upper case for cache keys and request bodies; site calls and routes use lower case. W8/W11 can pass either case and must not add another workspace load call.
- `DSimilarityEqualizerColumn` adds optional `minimum?: unknown`, the lowest allowed option value. Built-in panel/radar minimum calculations use descriptor step weights; registered weight controls receive the same optional minimum.

## What changed

All sixteen items in `reviews/W1-portal-ui.md` are addressed, including every W7-fix gate item:

| Review item | Change |
| --- | --- |
| 1 | Panel rejects all-zero aggregate weights; towers and radar clamp keyboard/pointer changes to the lowest positive aggregate. `rerank` shares the `needsRequery` try block. A RangeError requests the server; public editing/apply actions catch unexpected errors and expose German messages. |
| 2 | Patient and candidate comparison columns and workspace slot forwarding. |
| 3 | Selected presets use primary/solid styling, bold text and a check icon; selected ENUM options have a check and bold text. |
| 4 | Feature-state visible and accessible text is `aktiv`, `Pflicht`, `ignorieren`, with unknown-code fallback. |
| 5 | Server `issues[].details` are joined into the message. Transport failures use German HTTP-aware search/load messages; contract mismatch messages remain German. |
| 6 | Initial workspace loading runs in `onMounted`; the watcher handles later prop changes. SSR makes no service calls. |
| 7 | Added the missing G1 assertions listed below. |
| 8 | Every non-HIDDEN STRING_LIST, including ADVANCED, is read-only under “Weitere Einstellungen”. |
| 9 | Radar honors `enabledWhen`, derives rings from the first axis options, and has visible keyboard focus. |
| 10 | Number controls clamp out-of-range values and restore the profile value for other invalid input. |
| 11 | Store rejects invalid limits/labels; limit input restores the accepted value. |
| 12 | Config loading retries 503 five times, one second apart. Only permanent cached failures say “Funktion nicht verfügbar”; transient failures say “Konfiguration konnte nicht geladen werden.” |
| 13 | Lower-case use-case support described above. |
| 14 | Generic dialog explanations show feature codes, match/fact scores, relation levels and unused facts; row chip formatting stays unchanged. |
| 15 | Preset group role/name, contribution image role/value, and safe equalizer ARIA values for unknown options. |
| 16 | Initial profile deeply clones the view request before editing. |

Implementation remains generic and descriptor-driven. Existing registry isolation, renderer specificity/schema fallback, request canonicalization, response adoption, latest-action handling, local/server requery rules and theme tokens are retained.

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

All duplicate registrations throw. Aggregators come from kit `createAggregatorRegistry`, with WEIGHTED_SUM built in and server-only behavior for unknown kinds. Built-in controls: WEIGHT_STEP, ENUM, BOOLEAN, INTEGER and NUMBER. Unknown kinds and STRING_LIST use the read-only fallback. Registered controls receive `{spec, value, disabled}` (weight towers also receive optional `minimum`) and emit `update:value`.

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

No existing public exports were removed. Public exports include all components below, `SimilarityRegistry`, `SimilarityRendererKey`, the helpers above and the store installation/injection/types listed below.

## Components

All component names below are exported. Props use http-kit transport types where applicable. Events are listed with their payloads. An omitted event/slot entry means none.

| Component | Props | Events | Slots |
| --- | --- | --- | --- |
| DSimilarityWorkspace | api: ISimilarityAPI, useCase: UseCase / Lowercase<UseCase>, patientId: string | — | patient `{summary}`, overview `{overview, counts}`, summary `{row}` forwarded to rows and comparison |
| DSimilarityMetricPicker | metrics: MetricDescriptor[], value: string | update:value `(id)` | — |
| DSimilarityPresetPicker | descriptor, value: string, customised?: boolean | update:value `(id)` | — |
| DSimilarityParameterPanel | descriptor, parameters, filters?, filterConstraints?, queryAssessable?, constraintTexts? | update:parameter `(id, value)` | — |
| DSimilarityEqualizerColumn | spec: ParameterSpec, value: unknown, disabled?: boolean, minimum?: unknown | update:value `(value)` | default below the tower |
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
| DSimilarityCompare | descriptor, row, patient: unknown | close `()` | patient `{summary}`, summary `{row}` |
| DSimilarityEntryButton | api, useCase: UseCase / Lowercase<UseCase>, patientId, managingSite?: string / `{code}` / null | — | — |

The panel places weight towers and modality sub-controls from the descriptor, remaining controls and filters under “Weitere Einstellungen”, and advanced controls in a collapsed “Experten” group; non-HIDDEN STRING_LIST always goes under “Weitere Einstellungen”. Hidden controls are absent. `enabledWhen` disables a control without dropping its value. Towers support segments, arrow keys and Home/End; enum controls support arrows; numeric controls expose min/max/step. Radar geometry is generalised to the descriptor's modality count, with pointer capture, keyboard controls, dashed preset outline only when customised, and a text alternative. Radar and shares render only for WEIGHTED_SUM with at least three modalities. Shares use the descriptor's step weights.

Rows use descriptor labels, symbols, tone and scale. Non-assessable scores are hatched with text; missing scores show “nicht bewertet”; NONE scale has neither score number nor score bar. Contributions are separate from modality scores. Explanation chips filter `inRow`; comparison sections start with candidate-level “Gesamt”, then sort modalities by order with descriptor order as tie-breaker. Generic matches, facts and notes preserve their array order and contiguous group headings, including one-sided matches. Conflict markers include text. Comparison uses the supplied index summary and row data only, traps focus, closes on Escape and returns focus to the opener.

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

Actions: `ensureConfig(api, useCase)`, `ensureLocalSite(siteApi, useCase)`, `isEntryVisible(useCase, managingSite?)`, `load(api, useCase, patientId)`, `setMetric(id)`, `setPreset(id)`, `setParameter(id, value)`, `setFeatureState(id, state)`, `setMinLabel(id)`, `setLimit(n)`, `apply()`, `reset()`. Use-case arguments accept MTB, RD, mtb or rd; routes and site API paths use its lower-case form. The last search API stays in a closure.

## Verification and regression evidence

All required commands passed:

- `npx nx run-many -t build --projects=@dnpm-dip/kit,@dnpm-dip/http-kit,@dnpm-dip/vue`: 3 projects succeeded, including Vue declaration compilation.
- `npm run test --workspace=packages/vue`: 22 files, 225 tests passed (similarity: 105 tests in 3 files).
- `npx eslint packages/vue`: exit 0, no findings.
- `git diff --check`: exit 0.

`review.spec.ts` adds 32 tests. Running them against the pre-fix tracked source produced **24 failures and 8 passes**, including failures for every gate item (zero-weight panel and store, comparison patient, lower-case caches, German chip text, server errors, SSR loading, visible selection). The fixed source passes these regression cases. Tests for already-correct behavior and the missing G1 assertions are retained too.

`components.spec.ts` now directly asserts slider ARIA updates and one click emission; rendered radar vertex coordinates and weight text; score-bar backgrounds and no bar for null scores; tie ordering; control placement in towers/details (including ADVANCED STRING_LIST); unseen label symbols/texts; and selection markers. Additional regressions cover workspace customisation after changing/restoring a parameter and changing a feature state, both comparison slot scopes, workspace Escape/focus return, panel constraint text, row-mode match/fact filtering, and a custom renderer coexisting with another modality's generic explanation in one dialog. G1.17 request strings are built by hand and checked after preset and non-weight parameter changes across MTB, RD, toy, unseen-total and unseen-empty; the empty descriptor explicitly asserts that it has no editable parameter.

## Scope and open points

Changes are confined to `packages/vue` and this required root report. No dependencies, lockfiles, release versions, generated distributions, theme files or other packages are changed. Existing node_modules was present, so npm ci was not needed. Referenced design/review documents were read; no file outside this worktree was edited. No push or GitHub access was performed.

No W7 review items remain open. W8/W11 still own use-case summaries, overviews, pages and entry-button placement (G1.9/G1.10); W8 owns logout reset. Browser/G2 integration remains with the later work packages. This report's component table is the W8/W11 handoff API.

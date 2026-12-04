import type { ISimilarityAPI, SearchRequest, SearchResult } from '@dnpm-dip/http-kit';
import { parseIndexPatientView, parseSearchResult, parseSimilarityConfig } from '@dnpm-dip/http-kit';
import { effectiveProfile } from '@dnpm-dip/kit';
import { vi } from 'vitest';
import mtbConfig from '../../fixtures/similarity/mtb-config.json';
import mtbView from '../../fixtures/similarity/mtb-index-patient.json';
import mtbResult from '../../fixtures/similarity/mtb-search-result.json';
import rdConfig from '../../fixtures/similarity/rd-config.json';
import rdView from '../../fixtures/similarity/rd-index-patient.json';
import rdResult from '../../fixtures/similarity/rd-search-result.json';
import toyResult from '../../fixtures/similarity/mtb-search-result-toy.json';
import total from '../../fixtures/similarity/unseen-total.json';
import empty from '../../fixtures/similarity/unseen-empty.json';

const toyView = {
    ...mtbView,
    metric: toyResult.metric,
    resources: toyResult.resources,
    defaultPreset: toyResult.request.preset,
    request: toyResult.request,
    queryFeatures: toyResult.queryFeatures,
    queryAssessable: toyResult.queryAssessable,
    presetFeatureStates: {},
    labelLegend: toyResult.labelLegend,
};
export const cases = [
    {
        name: 'MTB',
        config: mtbConfig,
        view: mtbView,
        result: mtbResult,
    },
    {
        name: 'RD',
        config: rdConfig,
        view: rdView,
        result: rdResult,
    },
    {
        name: 'toy',
        config: { ...mtbConfig, defaultMetric: toyResult.metric },
        view: toyView,
        result: toyResult,
    },
    { name: 'unseen-total', ...total },
    { name: 'unseen-empty', ...empty },
].map((c) => {
    const config = parseSimilarityConfig(c.config);
    const view = parseIndexPatientView(c.view);

    return {
        name: c.name,
        config,
        view,
        result: parseSearchResult(c.result),
        descriptor: config.metrics.find((m) => m.id === view.metric)!,
    };
});
export type Fixture = typeof cases[number];
export function apiFor(fixture: Fixture) {
    const cfg = structuredClone(fixture.config);
    const view = structuredClone(fixture.view);
    const result = structuredClone(fixture.result);
    const api = {
        getConfig: vi.fn(async () => cfg),
        getIndexPatient: vi.fn(async () => view),
        search: vi.fn(async (request: SearchRequest): Promise<SearchResult> => {
            const descriptor = cfg.metrics.find((m) => m.id === request.metric)!;
            const profile = effectiveProfile(descriptor, request.preset!, {
                parameters: request.parameters,
                featureStates: request.featureStates ?? undefined,
                minLabel: request.minLabel ?? undefined,
                limit: request.limit!,
            }, view.presetFeatureStates, cfg.filters);

            return { ...structuredClone(result), request: profile as SearchResult['request'] };
        }),
    } satisfies ISimilarityAPI;

    return {
        api,
        cfg,
        view,
        result,
    };
}

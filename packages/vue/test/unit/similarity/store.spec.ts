import {
    describe,
    expect,
    it,
    vi,
} from 'vitest';
import { rerank } from '@dnpm-dip/kit';
import type { EffectiveProfile, SearchResult } from '@dnpm-dip/http-kit';
import { createSimilarityRegistry } from '../../../src/components/similarity/registry';
import { createSimilarityWorkspaceStore } from '../../../src/stores/similarity-workspace/module';
import { apiFor, cases } from './helpers';

function setup(index = 0) {
    const fixture = cases[index];
    const registry = createSimilarityRegistry();
    const store = createSimilarityWorkspaceStore({ registry });

    return {
        fixture,
        registry,
        store,
        ...apiFor(fixture),
    };
}

describe.each(cases)('G1.8 store $name', (fixture) => {
    it('adopts server request and re-queries every non-weight change', async () => {
        const { api } = apiFor(fixture);
        const store = createSimilarityWorkspaceStore({ registry: createSimilarityRegistry() });

        await store.load(api, fixture.config.useCase, fixture.view.patientId);
        expect(store.applied.value).toEqual(store.result.value!.request);
        expect(api.search).toHaveBeenCalledTimes(1);

        const spec = fixture.descriptor.parameters.find((p) => p.kind !== 'WEIGHT_STEP' && p.visibility !== 'HIDDEN');

        if (spec) {
            await store.setParameter(spec.id, spec.default);
            expect(api.search).toHaveBeenCalledTimes(2);
        }

        const before = api.search.mock.calls.length;

        await store.setMinLabel(fixture.descriptor.labels[0].id);
        await store.setLimit(7);
        await store.setPreset(fixture.descriptor.presets[0].id);
        expect(api.search).toHaveBeenCalledTimes(before + 3);
        expect(store.profile.value!.featureStates).toEqual(fixture.view.presetFeatureStates[fixture.descriptor.presets[0].id] ?? {});

        const last = api.search.mock.calls.at(-1)![0];

        expect(last.parameters).toEqual({});
        expect(last).not.toHaveProperty('featureStates');
    });
    it('uses the aggregator only on weight changes and uses kit rerank', async () => {
        const { api } = apiFor(fixture);
        const registry = createSimilarityRegistry();
        const store = createSimilarityWorkspaceStore({ registry });

        await store.load(api, fixture.config.useCase, fixture.view.patientId);

        const weight = fixture.descriptor.parameters.find((p) => p.kind === 'WEIGHT_STEP');

        if (!weight) {
            expect(store.descriptor.value!.parameters.some((p) => p.kind === 'WEIGHT_STEP')).toBe(false);

            return;
        }

        const aggregator = { ...registry.aggregators.get(fixture.descriptor.aggregation.kind) };

        vi.spyOn(registry.aggregators, 'get').mockReturnValue(aggregator);

        const decision = vi.spyOn(aggregator, 'needsRequery').mockReturnValue(false);

        await store.setParameter(weight.id, 1);
        expect(api.search).toHaveBeenCalledTimes(1);
        expect(store.result.value!.results).toEqual(rerank(fixture.result.pool!, store.profile.value!, fixture.descriptor, aggregator));
        expect(store.requeryReason.value).toBe('Reihenfolge aktualisiert');
        decision.mockReturnValue(true);
        await store.setParameter(weight.id, 2);
        expect(api.search).toHaveBeenCalledTimes(2);
        decision.mockImplementation(() => {
            throw new RangeError('weights');
        });
        await store.setParameter(weight.id, 0);
        expect(api.search).toHaveBeenCalledTimes(3);
    });
});

it('G1.8 latest response wins, including invalidation by reset', async () => {
    const {
        store,
        api,
        fixture,
    } = setup();

    await store.load(api, fixture.config.useCase, fixture.view.patientId);

    let deferred = Promise.withResolvers<SearchResult>();

    api.search.mockImplementationOnce(() => deferred.promise);

    const pending = store.setLimit(8);

    await store.setLimit(9);

    const current = store.applied.value;

    deferred.resolve({ ...fixture.result, request: { ...fixture.result.request, limit: 8 } });
    await pending;
    expect(store.applied.value).toEqual(current);
    deferred = Promise.withResolvers<SearchResult>();
    api.search.mockImplementationOnce(() => deferred.promise);

    const pendingReset = store.setLimit(10);

    store.reset(); deferred.resolve(fixture.result); await pendingReset;
    expect(store.result.value).toBeNull();
    expect(store.status.value).toBe('idle');
});
it('G1.8 retries 503 five times one second apart and reports exhaustion', async () => {
    vi.useFakeTimers();

    try {
        const {
            store,
            api,
            fixture,
        } = setup();

        api.search.mockRejectedValue({ response: { status: 503 } });

        const pending = store.load(api, fixture.config.useCase, fixture.view.patientId);

        await vi.advanceTimersByTimeAsync(4999);
        expect(api.search).toHaveBeenCalledTimes(5);
        await vi.advanceTimersByTimeAsync(1); await pending;
        expect(api.search).toHaveBeenCalledTimes(6);
        expect(store.status.value).toBe('error');
        api.search.mockRejectedValueOnce({ status: 503 }).mockResolvedValue(fixture.result);

        const retry = store.apply();

        await vi.advanceTimersByTimeAsync(1000); await retry;
        expect(store.status.value).toBe('current');
    } finally {
        vi.useRealTimers();
    }
});
it('should share config probes and cache failures except unauthenticated responses', async () => {
    const {
        store,
        api,
        fixture,
    } = setup();

    await Promise.all([store.ensureConfig(api, 'MTB'), store.ensureConfig(api, 'MTB')]);
    expect(api.getConfig).toHaveBeenCalledTimes(1);
    expect(store.isEntryVisible('MTB')).toBe(true);
    store.reset();

    for (const code of [403, 404, 401, 503]) {
        store.reset(); api.getConfig.mockClear().mockRejectedValue({ status: code });
        await store.ensureConfig(api, 'MTB'); await store.ensureConfig(api, 'MTB');
        expect(api.getConfig).toHaveBeenCalledTimes(code === 401 ? 2 : 1);

        const availability = code === 503 ? 'error' : 'no';

        expect(store.availability.value.MTB).toBe(code === 401 ? undefined : availability);
        expect(store.isEntryVisible('MTB')).toBe(false);
    }

    for (const config of [{}, { ...fixture.config, contract: 'v9' }]) {
        store.reset(); api.getConfig.mockClear().mockResolvedValue(config as typeof fixture.config);
        await store.ensureConfig(api, 'MTB'); await store.ensureConfig(api, 'MTB');
        expect(api.getConfig).toHaveBeenCalledTimes(1);
        expect(store.availability.value.MTB).toBe('no');
    }

    store.reset(); api.getConfig.mockResolvedValue(fixture.config);
    await store.ensureConfig(api, 'MTB');

    const site = {
        getItems: vi.fn(async () => ({
            local: {
                code: 'own',
                system: '',
                display: '',
            },
            others: [],
        })),
    };

    await store.ensureLocalSite(site, 'MTB');
    expect(store.isEntryVisible('MTB', 'other')).toBe(false);
    expect(store.isEntryVisible('MTB', 'own')).toBe(true);
    store.reset(); expect(store.isEntryVisible('MTB')).toBe(false);
});
it('G1.12 metric switch drops overrides, remembers per use case, sends exact preset form', async () => {
    const {
        store,
        api,
        fixture,
        cfg,
    } = setup();
    const toy = cases[2];

    api.getIndexPatient.mockImplementation(async (_id?: string, metric?: string) => metric === toy.view.metric ? toy.view : fixture.view);
    await store.load(api, 'MTB', fixture.view.patientId);
    await store.setParameter('weight.entity', 1);
    await store.setMetric(toy.view.metric);
    expect(api.getIndexPatient).toHaveBeenLastCalledWith(fixture.view.patientId, toy.view.metric);

    const expected = `{"contract":"v0.3","useCase":"MTB","indexPatientId":"${fixture.view.patientId}","metric":"${toy.view.metric}","preset":"${toy.view.defaultPreset}","parameters":{},"minLabel":"${toy.view.request.minLabel}","limit":${cfg.limits.defaultLimit}}`;

    expect(JSON.stringify(api.search.mock.calls.at(-1)![0])).toBe(expected);
    await store.load(api, 'MTB', fixture.view.patientId);
    expect(store.descriptor.value!.id).toBe(toy.view.metric);
    store.reset(); await store.load(api, 'MTB', fixture.view.patientId);
    expect(store.descriptor.value!.id).toBe(fixture.descriptor.id);
});
it('G1.4 refuses too many MUST, G1.13 blocks constraints and hidden changes', async () => {
    const {
        store,
        api,
        fixture,
    } = setup(1);

    await store.load(api, 'RD', fixture.view.patientId);

    const features = fixture.view.queryFeatures.filter((f) => f.settable);

    store.profile.value!.featureStates = Object.fromEntries(Array.from({ length: fixture.descriptor.featureStates.maxMust }, (_, i) =>
        [`unknown-${i}`, 'MUST']));

    const before = api.search.mock.calls.length;

    await store.setFeatureState(features[0].id, 'MUST');
    expect(store.message.value).toContain('Merkmale'); expect(api.search).toHaveBeenCalledTimes(before);
    await store.setFeatureState(features[0].id, 'IGNORE');
    expect(api.search).toHaveBeenCalledTimes(before + 1);

    const hidden = fixture.descriptor.parameters.find((p) => p.visibility === 'HIDDEN')!;

    await store.setParameter(hidden.id, 'changed');
    expect(api.search).toHaveBeenCalledTimes(before + 1);
    await store.setParameter('pools.solved', false);

    const count = api.search.mock.calls.length;

    await store.setParameter('pools.unsolved', false);
    expect(api.search).toHaveBeenCalledTimes(count);
    expect(store.status.value).toBe('draft');
    expect(store.message.value).toContain(fixture.config.filterConstraints[0].text);
});
it('G1.14 unknown aggregator requests on every parameter change', async () => {
    const {
        store,
        api,
        fixture,
        cfg,
    } = setup();

    cfg.metrics[0].aggregation.kind = 'SERVER_ONLY';
    await store.load(api, 'MTB', fixture.view.patientId);
    await store.setParameter('weight.entity', 1); await store.setParameter('weight.entity', 2);
    expect(api.search).toHaveBeenCalledTimes(3);
});
it('G1.15 custom aggregator controls reranking, duplicate throws', async () => {
    const {
        store,
        api,
        fixture,
        cfg,
        registry,
    } = setup();

    cfg.metrics[0].aggregation.kind = 'CUSTOM';

    const custom = {
        kind: 'CUSTOM',
        needsRequery: vi.fn(() => false),
        aggregate: vi.fn((row: { patientId: string }, _profile: EffectiveProfile) => ({
            S: row.patientId === fixture.result.pool!.entries[0].patientId ? 0 : 1,
            C: 1,
            perModality: fixture.descriptor.modalities.map(() => ({ w: 1, contribution: 0 })),
        })),
    };

    registry.aggregators.register(custom);
    expect(() => registry.aggregators.register(custom)).toThrow();
    await store.load(api, 'MTB', fixture.view.patientId);
    await store.setParameter('weight.entity', 1);
    expect(api.search).toHaveBeenCalledTimes(1);
    expect(custom.aggregate).toHaveBeenCalled();
    expect(store.result.value!.results).toEqual(rerank(fixture.result.pool!, store.profile.value!, cfg.metrics[0], custom));
    custom.needsRequery.mockReturnValue(true); await store.setParameter('weight.entity', 2);
    expect(api.search).toHaveBeenCalledTimes(2);
});
it('G1.8 a weight change cannot reuse a pool with pending non-weight changes', async () => {
    const {
        store,
        api,
        fixture,
        registry,
    } = setup();

    await store.load(api, 'MTB', fixture.view.patientId);

    const aggregator = { ...registry.aggregators.get('WEIGHTED_SUM'), needsRequery: () => false };

    vi.spyOn(registry.aggregators, 'get').mockReturnValue(aggregator);

    const deferred = Promise.withResolvers<SearchResult>();

    api.search.mockImplementationOnce(() => deferred.promise);

    const pending = store.setLimit(9);

    await store.setParameter('weight.entity', 1);
    expect(api.search).toHaveBeenCalledTimes(3);
    deferred.resolve(fixture.result); await pending;
    expect(store.profile.value!.limit).toBe(9);
});
it('G1.17 request bytes reproduce the contract parameter and preset examples', async () => {
    const mtbRequest = (await import('@similarity-fixtures/mtb-search-request.json')).default;
    const rdRequest = (await import('@similarity-fixtures/rd-search-request.json')).default;
    const mtb = setup();

    await mtb.store.load(mtb.api, 'MTB', mtb.fixture.view.patientId);
    await mtb.store.setParameter('molecular.maxRung', 3);
    expect(JSON.stringify(mtb.api.search.mock.calls.at(-1)![0])).toBe(JSON.stringify(mtbRequest));

    const rd = setup(1);

    await rd.store.load(rd.api, 'RD', rd.fixture.view.patientId);
    await rd.store.setPreset('DIAGNOSE_ME');
    expect(JSON.stringify(rd.api.search.mock.calls.at(-1)![0])).toBe(JSON.stringify(rdRequest));
});
it('G1.12 metric switch preserves limit and replaces label ids', async () => {
    const {
        store,
        api,
        fixture,
    } = setup();
    const toy = cases[2];

    api.getIndexPatient.mockImplementation(async (_id?: string, metric?: string) => metric === toy.view.metric ? toy.view : fixture.view);
    await store.load(api, 'MTB', fixture.view.patientId);
    await store.setLimit(17); await store.setMetric(toy.view.metric);
    expect(api.search.mock.calls.at(-1)![0]).toMatchObject({
        limit: 17,
        minLabel: toy.view.request.minLabel,
        parameters: {},
    });
});
it('G1.8 overlapping metric view requests cannot restore an older descriptor', async () => {
    const {
        store,
        api,
        fixture,
    } = setup();
    const toy = cases[2]; const deferred = Promise.withResolvers<typeof fixture.view>();

    await store.load(api, 'MTB', fixture.view.patientId);
    api.getIndexPatient.mockImplementationOnce(() => deferred.promise);

    const older = store.setMetric(toy.view.metric);

    await store.setMetric(fixture.descriptor.id);
    deferred.resolve(toy.view); await older;
    expect(store.descriptor.value!.id).toBe(fixture.descriptor.id);
    expect(api.search).toHaveBeenCalledTimes(2);
});
it('G1.11 a config response pending across reset cannot refill session caches', async () => {
    const {
        store,
        api,
        fixture,
    } = setup(); const deferred = Promise.withResolvers<typeof fixture.config>();

    api.getConfig.mockReturnValueOnce(deferred.promise);

    const pending = store.ensureConfig(api, 'MTB');

    store.reset();
    deferred.resolve(fixture.config); await pending;
    expect(store.isEntryVisible('MTB')).toBe(false);
    await store.ensureConfig(api, 'MTB'); expect(api.getConfig).toHaveBeenCalledTimes(2);
});
it('G1.8 incompatible result is unusable and an applied server profile replaces drafts', async () => {
    const {
        store,
        api,
        fixture,
    } = setup();

    api.search.mockResolvedValueOnce({ ...fixture.result, contract: 'v9' });
    await store.load(api, 'MTB', fixture.view.patientId);
    expect(store.result.value).toBeNull(); expect(store.status.value).toBe('error');
    api.search.mockResolvedValueOnce({ ...fixture.result, request: { ...fixture.result.request, limit: 13 } });
    await store.apply(); expect(store.profile.value!.limit).toBe(13); expect(store.applied.value!.limit).toBe(13);
});

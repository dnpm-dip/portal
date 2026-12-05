import {
    describe,
    expect,
    it,
    vi,
} from 'vitest';
import { flushPromises } from '@vue/test-utils';
import type { ExplanationResult } from '@dnpm-dip/http-kit';
import { buildExplanationRequest } from '@dnpm-dip/kit';
import * as httpKit from '@dnpm-dip/http-kit';
import { createSimilarityRegistry } from '../../../src/components/similarity/registry';
import { createSimilarityWorkspaceStore } from '../../../src/stores/similarity-workspace/module';
import { apiFor, cases } from './helpers';

const stale = 'Die Daten haben sich seit der Suche geändert. Bitte neu suchen.';

describe.each(cases)('G1.8/G1.17 comparison $name', (fixture) => {
    async function setup() {
        const registry = createSimilarityRegistry();
        const store = createSimilarityWorkspaceStore({ registry });
        const { api } = apiFor(fixture);

        await store.load(api, fixture.config.useCase, fixture.view.patientId);

        const row = store.result.value!.results[0];
        const response = {
            ...structuredClone(fixture.explained),
            request: structuredClone(store.ranked.value!),
            row: {
                ...structuredClone(fixture.explained.row),
                patientId: row.patientId,
                rank: row.rank,
                label: row.label,
            },
        };

        api.explain.mockResolvedValue(response);

        return {
            registry,
            store,
            api,
            row,
            response,
        };
    }
    it('sends one exact explanation request per open without caching', async () => {
        const {
            store,
            api,
            row,
        } = await setup();

        for (let count = 1; count <= 2; count++) {
            await store.openComparison(row);
            expect(api.explain).toHaveBeenCalledTimes(count);

            const expected = buildExplanationRequest({
                useCase: fixture.config.useCase,
                indexPatientId: fixture.view.patientId,
                descriptor: fixture.descriptor,
                profile: store.applied.value!,
                ranked: store.ranked.value!,
                filters: fixture.config.filters,
                queryFeatures: fixture.result.queryFeatures,
                patientId: row.patientId,
            });

            expect(JSON.stringify(api.explain.mock.calls.at(-1)![0])).toBe(JSON.stringify(expected));

            const applied = store.applied.value!;
            const exact = `{"contract":"v0.3","useCase":"${fixture.config.useCase}","indexPatientId":"${fixture.view.patientId}","metric":"${applied.metric}","preset":"${applied.preset}","parameters":{},"featureStates":${JSON.stringify(applied.featureStates)},"minLabel":"${applied.minLabel}","limit":${applied.limit},"rerank":{},"patientId":"${row.patientId}"}`;

            expect(JSON.stringify(api.explain.mock.calls.at(-1)![0])).toBe(exact);
            expect(api.explain.mock.calls.at(-1)![0].rerank).toEqual({});
            expect(store.comparison.value?.status).toBe('ready');
            store.closeComparison();
        }
    });
    it.each(['patientId', 'rank', 'label', 'request', '404'] as const)('marks %s stale without changing workspace status or message', async (member) => {
        const {
            store,
            api,
            row,
            response,
        } = await setup();
        const status = store.status.value;
        const message = store.message.value;

        if (member === '404') {
            api.explain.mockRejectedValue({ status: 404 });
        } else {
            if (member === 'request') {
                response.request.limit++;
            } else if (member === 'rank') {
                response.row.rank++;
            } else {
                response.row[member] += '-changed';
            }

            api.explain.mockResolvedValue(response);
        }

        await store.openComparison(row);
        expect(store.comparison.value?.status).toBe('stale');
        expect(store.comparison.value?.message).toBe(stale);
        expect(store.comparison.value?.explained).toBeNull();
        expect(store.status.value).toBe(status);
        expect(store.message.value).toBe(message);
    });
    it.each([500, 'contract', 'malformed'])('isolates comparison error %s', async (failure) => {
        const {
            store,
            api,
            row,
            response,
        } = await setup();

        store.message.value = 'Workspace message';

        if (failure === 500) {
            api.explain.mockRejectedValue({ status: 500 });
        } else {
            api.explain.mockResolvedValue(failure === 'contract' ? { ...response, contract: 'v0.2' } : {} as ExplanationResult);
        }

        await store.openComparison(row);
        expect(store.comparison.value?.status).toBe('error');
        expect(store.comparison.value?.message).toBe(failure === 'contract' ? 'Portal und Server passen nicht zusammen. Bitte den Support informieren.' : 'Der Vergleich konnte nicht geladen werden.');
        expect(store.status.value).toBe('current');
        expect(store.message.value).toBe('Workspace message');
    });
    it.each(['close', 'load', 'metric', 'reset'] as const)('ignores a late response after %s', async (action) => {
        const {
            store,
            api,
            row,
            response,
        } = await setup();
        const held = Promise.withResolvers<ExplanationResult>();

        api.explain.mockReturnValueOnce(held.promise);

        const pending = store.openComparison(row);

        expect(store.comparison.value?.status).toBe('loading');

        if (action === 'close') {
            store.closeComparison();
        } else if (action === 'load') {
            await store.load(api, fixture.config.useCase, 'another-patient');
        } else if (action === 'metric') {
            await store.setMetric(fixture.descriptor.id);
        } else {
            store.reset();
        }

        expect(store.comparison.value).toBeNull();
        held.resolve(response);
        await pending;
        expect(store.comparison.value).toBeNull();
    });
    it('closes on config failure after opening and ignores the late explanation (M3)', async () => {
        const {
            store,
            api,
            row,
            response,
        } = await setup();
        const held = Promise.withResolvers<ExplanationResult>();

        api.explain.mockReturnValueOnce(held.promise);

        const opening = store.openComparison(row);
        const { api: failingAPI } = apiFor(fixture);

        failingAPI.getConfig.mockRejectedValue({ status: 500 });
        await store.load(failingAPI, fixture.config.useCase === 'MTB' ? 'RD' : 'MTB', 'another-patient');
        expect(failingAPI.getConfig).toHaveBeenCalled();
        expect(store.status.value).toBe('error');
        expect(store.comparison.value).toBeNull();
        held.resolve(response); await opening;
        expect(store.comparison.value).toBeNull();
    });
    it('keeps B ready when A answers last', async () => {
        const {
            store,
            api,
            row,
            response,
        } = await setup();
        const held = Promise.withResolvers<ExplanationResult>();
        const second = { ...row, patientId: 'second-candidate' };

        api.explain.mockReturnValueOnce(held.promise);

        const opening = store.openComparison(row);

        api.explain.mockResolvedValueOnce({ ...response, row: { ...response.row, patientId: second.patientId } });
        await store.openComparison(second);
        expect(store.comparison.value?.row.patientId).toBe(second.patientId);
        expect(store.comparison.value?.status).toBe('ready');
        held.resolve(response); await opening;
        expect(store.comparison.value?.row.patientId).toBe(second.patientId);
        expect(store.comparison.value?.explained?.patientId).toBe(second.patientId);
        expect(store.comparison.value?.status).toBe('ready');
    });
    it('opens the clicked row with an error when parsing its request fails', async () => {
        const {
            store,
            api,
            row,
            response,
        } = await setup();
        const held = Promise.withResolvers<ExplanationResult>();

        api.explain.mockReturnValueOnce(held.promise);

        const opening = store.openComparison(row);
        const previous = store.comparison.value!;
        const second = { ...row, patientId: 'second-candidate' };
        const parser = vi.spyOn(httpKit, 'parseExplanationRequest').mockImplementation(() => {
            throw new Error('Invalid request');
        });

        try {
            await store.openComparison(second);
            expect(store.comparison.value?.row.patientId).toBe(second.patientId);
            expect(store.comparison.value?.status).toBe('error');
            expect(store.comparison.value?.message).toContain('Der Vergleich konnte nicht geladen werden.');
            expect(previous.status).toBe('loading');
            held.resolve(response); await opening;
            expect(store.comparison.value?.row.patientId).toBe(second.patientId);
            expect(store.comparison.value?.status).toBe('error');
        } finally {
            parser.mockRestore();
        }
    });
    it('opens an error for the clicked row when the search context is missing', async () => {
        const { store, row } = await setup();

        store.ranked.value = null;
        await store.openComparison(row);
        expect(store.comparison.value?.row).toEqual(row);
        expect(store.comparison.value?.status).toBe('error');
    });
    it.each(['search-first', 'explanation-first'])('keeps the captured row and request on result adoption: %s', async (order) => {
        const {
            store,
            api,
            row,
            response,
        } = await setup();
        const explanation = Promise.withResolvers<ExplanationResult>();
        const search = Promise.withResolvers<typeof fixture.result>();

        api.search.mockReturnValueOnce(search.promise);

        const searching = store.setLimit(7);

        api.explain.mockReturnValueOnce(explanation.promise);

        const opening = store.openComparison(row);
        const captured = structuredClone(store.comparison.value!);
        const adopt = async () => {
            search.resolve({ ...fixture.result, request: { ...fixture.result.request, limit: 7 } });
            await searching;
        };
        const explain = async () => {
            explanation.resolve(response); await opening;
        };

        if (order === 'search-first') {
            await adopt(); await explain();
        } else {
            await explain(); await adopt();
        }

        expect(store.ranked.value?.limit).toBe(7);
        expect(store.comparison.value).toMatchObject({
            row: captured.row,
            request: captured.request,
            ranked: captured.ranked,
            status: 'ready',
        });
        api.explain.mockRejectedValueOnce({ status: 500 });
        await store.retryComparison();
        expect(api.explain.mock.calls.at(-1)![0]).toEqual(captured.request);
        expect(store.comparison.value?.ranked).toEqual(captured.ranked);
    });
    it('retains ranked after a failed re-query and explains the shown profile', async () => {
        const {
            store,
            api,
            row,
        } = await setup();
        const ranked = structuredClone(store.ranked.value);

        api.search.mockRejectedValueOnce({ status: 500 });
        await store.setLimit(7);
        expect(store.ranked.value).toEqual(ranked);
        await store.openComparison(row);
        expect(store.comparison.value?.ranked).toEqual(ranked);
        expect(store.comparison.value?.request.limit).toBe(ranked!.limit);
        expect(store.status.value).toBe('error');
    });
    it('retries 503 five times one second apart only while current', async () => {
        const {
            store,
            api,
            row,
        } = await setup();

        vi.useFakeTimers();

        try {
            api.explain.mockRejectedValue({ status: 503 });

            const pending = store.openComparison(row);

            await vi.advanceTimersByTimeAsync(4999);
            expect(api.explain).toHaveBeenCalledTimes(5);
            await vi.advanceTimersByTimeAsync(1); await pending;
            expect(api.explain).toHaveBeenCalledTimes(6);
            expect(store.comparison.value?.status).toBe('error');
            expect(store.status.value).toBe('current');

            const retry = store.retryComparison();

            await flushPromises();
            store.closeComparison();
            await vi.advanceTimersByTimeAsync(5000); await retry;
            expect(api.explain).toHaveBeenCalledTimes(7);
            expect(store.comparison.value).toBeNull();
        } finally {
            vi.useRealTimers();
        }
    });
});

describe.each(cases.filter((fixture) => fixture.result.pool))('G1.8/G1.17 local ranking $name', (fixture) => {
    it('explains a pool entrant with the raised weight and keeps ranked after failed search', async () => {
        const registry = createSimilarityRegistry();
        const store = createSimilarityWorkspaceStore({ registry });
        const { api, result } = apiFor(fixture);
        const entrant = structuredClone(result.pool!.entries.at(-1)!);

        entrant.patientId = 'pool-only-candidate';
        entrant.label = fixture.descriptor.labels[0].id;
        result.pool!.entries.push(entrant);
        result.results = result.results.filter((r) => r.patientId !== entrant.patientId);

        const aggregator = registry.aggregators.get(fixture.descriptor.aggregation.kind);

        vi.spyOn(aggregator, 'needsRequery').mockReturnValue(false);

        const aggregate = aggregator.aggregate.bind(aggregator);

        vi.spyOn(aggregator, 'aggregate').mockImplementation((r, p, d) => ({ ...aggregate(r, p, d), S: r.patientId === entrant.patientId ? 1 : 0 }));
        await store.load(api, fixture.config.useCase, fixture.view.patientId);

        const weight = fixture.descriptor.parameters.find((p) => p.kind === 'WEIGHT_STEP' && p.options!.some((o) => Number(o.value) > Number(store.applied.value!.parameters[p.id])))!;
        const raised = weight.options!.find((o) => Number(o.value) > Number(store.applied.value!.parameters[weight.id]))!.value;

        await store.setParameter(weight.id, raised);
        expect(api.search).toHaveBeenCalledTimes(1);

        const row = store.result.value!.results.find((r) => r.patientId === entrant.patientId)!;

        expect(row).toBeDefined();
        expect(store.ranked.value?.parameters[weight.id]).toEqual(raised);
        await store.openComparison(row);
        expect(api.explain.mock.calls.at(-1)![0].rerank).toEqual({ [weight.id]: raised });

        const expected = buildExplanationRequest({
            useCase: fixture.config.useCase,
            indexPatientId: fixture.view.patientId,
            descriptor: fixture.descriptor,
            profile: store.applied.value!,
            ranked: store.ranked.value!,
            filters: fixture.config.filters,
            queryFeatures: fixture.result.queryFeatures,
            patientId: row.patientId,
        });

        expect(JSON.stringify(api.explain.mock.calls.at(-1)![0])).toBe(JSON.stringify(expected));

        const ranked = structuredClone(store.ranked.value);

        api.search.mockRejectedValueOnce({ status: 500 });
        await store.setLimit(9);
        expect(store.ranked.value).toEqual(ranked);
    });
});

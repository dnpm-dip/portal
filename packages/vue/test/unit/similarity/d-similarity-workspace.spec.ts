import { injectStore as injectAuthStore } from '@authup/client-web-kit';
import { defineComponent, h } from 'vue';
import DSimilarityEqualizerColumn from '../../../src/components/similarity/DSimilarityEqualizerColumn.vue';
import DSimilarityIndexStrip from '../../../src/components/similarity/DSimilarityIndexStrip.vue';
import DSimilarityRadar from '../../../src/components/similarity/DSimilarityRadar.vue';
import DSimilarityResultRow from '../../../src/components/similarity/DSimilarityResultRow.vue';
import DSimilarityStatusBar from '../../../src/components/similarity/DSimilarityStatusBar.vue';
import { 
    afterEach, 
    describe, 
    expect, 
    it, 
    vi, 
} from 'vitest';
import { enableAutoUnmount, flushPromises } from '@vue/test-utils';
import { SimilarityAPI } from '@dnpm-dip/http-kit';
import { createFakeClient, fakeResponse } from '@dnpm-dip/http-kit/testing';
import { mountComponent } from '../../../src/testing';
import { DSimilarityWorkspace } from '../../../src/components/similarity';
import { createSimilarityWorkspaceStore } from '../../../src/stores/similarity-workspace/module';
import { injectSimilarityWorkspaceStore } from '../../../src/stores/similarity-workspace/singleton';

import { apiFor, cases } from './helpers';

enableAutoUnmount(afterEach);
afterEach(() => vi.restoreAllMocks());

const sample = cases[0];

describe('DSimilarityWorkspace', () => {
    it('should discard a search response that arrives after leaving the workspace', async () => {
        const { api } = apiFor(sample);
        const response = Promise.withResolvers<typeof sample.result>();

        api.search.mockReturnValueOnce(response.promise);

        const { wrapper, pinia } = mountComponent(DSimilarityWorkspace, {
            api, 
            useCase: 'MTB', 
            patientId: sample.view.patientId, 
        });

        await flushPromises();

        const store = injectSimilarityWorkspaceStore(wrapper.vm.$.appContext.app)(pinia);

        expect(store.view).not.toBeNull();
        wrapper.unmount();
        response.resolve(sample.result);
        await flushPromises();
        expect(store.result).toBeNull();
        expect(store.view).toBeNull();
        expect(store.profile).toBeNull();
        expect(store.status).toBe('idle');
    });
    it('should render every warning and its items in the search hints list', async () => {
        const { api, result } = apiFor(sample);

        result.warnings = [
            {
                code: 'FIRST', 
                text: 'Erster Hinweis', 
                items: ['Detail eins', 'Detail zwei'], 
            },
            {
                code: 'SECOND', 
                text: 'Zweiter Hinweis', 
                items: ['Weiteres Detail'], 
            },
        ];

        const { wrapper } = mountComponent(DSimilarityWorkspace, {
            api, 
            useCase: 'MTB', 
            patientId: sample.view.patientId, 
        });

        await flushPromises();

        const hints = wrapper.get('ul[aria-label="Hinweise zur Suche"]');

        expect(hints.findAll('li').map((item) => item.text())).toEqual([
            '⚠ Erster Hinweis Detail eins · Detail zwei',
            '⚠ Zweiter Hinweis Weiteres Detail',
        ]);
    });

    it('should omit search hints when there are no warnings', async () => {
        const {
            api, 
            result, 
            view, 
        } = apiFor(sample);

        result.warnings = []; view.warnings = [];

        const { wrapper } = mountComponent(DSimilarityWorkspace, {
            api, 
            useCase: 'MTB', 
            patientId: sample.view.patientId, 
        });

        await flushPromises();
        expect(wrapper.find('[aria-label="Hinweise zur Suche"]').exists()).toBe(false);
    });

    it('should announce the store constraint message once and clear patient data on leaving', async () => {
        const rd = cases[1];
        const { api } = apiFor(rd);
        const { wrapper, pinia } = mountComponent(DSimilarityWorkspace, {
            api, 
            useCase: 'RD', 
            patientId: rd.view.patientId, 
        });

        await flushPromises();

        const store = injectSimilarityWorkspaceStore(wrapper.vm.$.appContext.app)(pinia);
        const constraint = rd.config.filterConstraints[0];

        for (const id of constraint.parameters) {
            await store.setParameter(id, false);
        }

        await flushPromises();
        expect(store.status).toBe('draft');
        expect(wrapper.findAll('[role="alert"]').map((alert) => alert.text())).toEqual([store.message]);
        expect(store.message).toContain(constraint.text);
        expect(wrapper.text().split(constraint.text)).toHaveLength(2);
        wrapper.unmount();
        expect([store.view, store.result, store.profile, store.applied, store.ranked, store.comparison]).toEqual(Array(6).fill(null));
        await store.ensureConfig(api, 'RD');
        expect(api.getConfig).toHaveBeenCalledTimes(1);
    });

    it('should scroll only once after retrying a search', async () => {
        const { api } = apiFor(sample);

        api.search.mockRejectedValueOnce(new Error('Suche fehlgeschlagen'));

        const { wrapper } = mountComponent(DSimilarityWorkspace, {
            api, 
            useCase: 'MTB', 
            patientId: sample.view.patientId, 
        });

        await flushPromises();

        const scroll = vi.spyOn(Element.prototype, 'scrollIntoView').mockImplementation(() => {});
        const windowScroll = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});

        await wrapper.findAll('button').find((button) => button.text() === 'Erneut suchen')!.trigger('click');
        await flushPromises();
        expect(scroll.mock.calls.length + windowScroll.mock.calls.length).toBe(1);
    });
});

describe('similarity controls', () => {
    it('should offer the same user weight axes as towers and hide a radar with fewer than three', async () => {
        const descriptor = structuredClone(sample.descriptor);
        const weights = descriptor.parameters.filter((parameter) => parameter.kind === 'WEIGHT_STEP');

        weights[0].visibility = 'HIDDEN';
        weights[1].visibility = 'ADVANCED';

        const { wrapper } = mountComponent(DSimilarityRadar, { descriptor, parameters: sample.view.request.parameters });

        expect(wrapper.findAll('[role="slider"]').map((slider) => slider.attributes('aria-label'))).toEqual(weights.slice(2).map((weight) => `Radar: ${weight.label}`));
        weights[2].visibility = 'HIDDEN';
        await wrapper.setProps({ descriptor: structuredClone(descriptor) });
        expect(wrapper.find('[role="slider"]').exists()).toBe(false);
    });

    it('should clamp an unknown radar weight to zero and allow keyboard adjustment', async () => {
        const spec = sample.descriptor.parameters.find((parameter) => parameter.kind === 'WEIGHT_STEP')!;
        const { wrapper } = mountComponent(DSimilarityRadar, {
            descriptor: sample.descriptor,
            parameters: { ...sample.view.request.parameters, [spec.id]: 'old-value' },
        });
        const slider = wrapper.get(`[role="slider"][aria-label="Radar: ${spec.label}"]`);

        expect(slider.attributes('aria-valuenow')).toBe('0');
        await slider.trigger('keydown', { key: 'ArrowUp' });
        expect(wrapper.emitted('update:parameter')?.[0]).toEqual([spec.id, spec.options![1].value]);
    });

    it('should omit an empty searched-pools line', () => {
        const rd = cases[1];
        const { wrapper } = mountComponent(DSimilarityStatusBar, {
            filters: rd.config.filters,
            parameters: Object.fromEntries(rd.config.filters.map((filter) => [filter.id, false])),
            warnings: [],
        });

        expect(wrapper.text()).not.toContain('Durchsucht:');
    });

    it.each(['score', 'reason', 'contribution'])('should show the %s text outside the visually hidden utility', (kind) => {
        const row = structuredClone(sample.result.results[0]);

        row.modalities[0].assessable = false;
        row.modalities[0].step = 1;
        row.modalities[0].w = 1;

        const rendered = mountComponent(DSimilarityResultRow, { row, descriptor: sample.descriptor }).wrapper;

        expect(rendered.text()).toContain(`Rangwert ${row.S.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`);

        const scoreText = `Rangwert ${row.S.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

        expect(rendered.text().split(scoreText)).toHaveLength(2);

        const reasonText = 'nicht vergleichbar: Angaben fehlen bei einem der beiden Patienten';
        const text = rendered.findAll('span').find((node) => {
            if (kind === 'score') {
                return node.text() === scoreText;
            }

            return kind === 'reason' ? node.text() === reasonText : node.text().startsWith('Beitrag zur Reihenfolge:');
        })!;

        expect(text.exists()).toBe(true);
        expect(text.element.closest('.sr-only')).toBeNull();
        expect(rendered.text().indexOf(sample.descriptor.modalities[0].label)).toBeLessThan(rendered.text().indexOf(reasonText));
    });

    it('should show the preset text while announcing it through the slider', () => {
        const spec = sample.descriptor.parameters.find((parameter) => parameter.kind === 'WEIGHT_STEP')!;
        const column = mountComponent(DSimilarityEqualizerColumn, {
            spec, 
            value: spec.options![2].value, 
            preset: spec.options![1].value, 
        }).wrapper;

        expect(column.get('[role="slider"]').attributes('aria-valuetext')).toBe(`${spec.options![2].label}; Vorgabe: ${spec.options![1].label}`);

        const preset = column.findAll('span').find((node) => node.text() === `Vorgabe: ${spec.options![1].label}`)!;

        expect(preset.exists()).toBe(true);
        expect(preset.element.closest('.sr-only')).toBeNull();
        expect(preset.attributes('aria-hidden')).toBe('true');
    });

    it('should state the weight-off fact once in the modality cell accessible text', () => {
        const row = structuredClone(sample.result.results[0]);

        row.modalities[0].w = 0;
        row.modalities[0].step = 0;

        const { wrapper } = mountComponent(DSimilarityResultRow, { row, descriptor: sample.descriptor });
        const badge = wrapper.findAll('span').find((node) => node.text() === 'nicht gewichtet')!;
        const cell = badge.element.parentElement!.parentElement!;

        expect(cell.textContent).toContain(sample.descriptor.modalities[0].label);
        expect(cell.textContent.match(/nicht gewichtet|Gewicht „aus“: zählt nicht für die Reihenfolge/g)).toEqual(['nicht gewichtet']);
    });

    it('should offer expansion only when features exceed their measured container', async () => {
        let height = 65;

        vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockImplementation(() => 65);
        vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockImplementation(() => height);

        const { wrapper } = mountComponent(DSimilarityIndexStrip, {
            descriptor: sample.descriptor, 
            features: sample.view.queryFeatures, 
            states: {}, 
        });

        await flushPromises();
        expect(wrapper.findAll('button').some((button) => button.text().startsWith('alle Merkmale'))).toBe(false);
        height = 90;
        await wrapper.setProps({ features: [...sample.view.queryFeatures] });
        await flushPromises();

        const expand = wrapper.findAll('button').find((button) => button.text().startsWith('alle Merkmale'))!;

        expect(expand.attributes('aria-expanded')).toBe('false');
        await expand.trigger('click');
        expect(expand.attributes('aria-expanded')).toBe('true');
    });
});

describe('similarity workspace store', () => {
    it('should retain a cached failure when a workspace probe is superseded during backoff', async () => {
        vi.useFakeTimers();

        try {
            let status = 500;
            const client = createFakeClient({ handlers: { 'GET /mtb/similarity/config': () => fakeResponse(status) } });
            const api = new SimilarityAPI({ client, useCase: 'mtb' });
            const store = createSimilarityWorkspaceStore();

            await store.ensureConfig(api, 'MTB');
            status = 503;

            const pending = store.load(api, 'MTB', sample.view.patientId);

            await vi.advanceTimersByTimeAsync(0);
            expect(client.requests).toHaveLength(2);
            store.clearResult();
            await vi.advanceTimersByTimeAsync(1000);
            await pending;
            await store.ensureConfig(api, 'MTB');
            expect(client.requests).toHaveLength(2);
            expect(store.availability.value.MTB).toBe('error');
            expect(store.isEntryVisible('MTB')).toBe(false);
        } finally {
            vi.useRealTimers();
        }
    });

    it('should retain a cached failure when a workspace probe is unauthenticated', async () => {
        let status = 500;
        const client = createFakeClient({ handlers: { 'GET /mtb/similarity/config': () => fakeResponse(status) } });
        const api = new SimilarityAPI({ client, useCase: 'mtb' });
        const store = createSimilarityWorkspaceStore();

        await store.ensureConfig(api, 'MTB');
        status = 401;
        await store.load(api, 'MTB', sample.view.patientId);
        expect(client.requests).toHaveLength(2);
        await store.ensureConfig(api, 'MTB');
        expect(client.requests).toHaveLength(2);
        expect(store.availability.value.MTB).toBe('error');
        expect(store.isEntryVisible('MTB')).toBe(false);
    });

    it.each([400, 403, 404, 500, 503])('should cache a failed configuration probe with HTTP %s until reset', async (status) => {
        const client = createFakeClient({ handlers: { 'GET /mtb/similarity/config': () => fakeResponse(status) } });
        const api = new SimilarityAPI({ client, useCase: 'mtb' });
        const store = createSimilarityWorkspaceStore();

        await store.ensureConfig(api, 'MTB');
        store.clearResult();
        await store.ensureConfig(api, 'MTB');
        expect(client.requests).toHaveLength(1);
        expect(store.availability.value.MTB).toBe([403, 404].includes(status) ? 'no' : 'error');
        store.reset();
        await store.ensureConfig(api, 'MTB');
        expect(client.requests).toHaveLength(2);
    });

    it.each([new Error('Network error'), { code: 'ETIMEDOUT' }, { status: 502 }])('should hide entries after a transient probe failure and recover on load (%j)', async (error) => {
        const { api } = apiFor(sample);
        const store = createSimilarityWorkspaceStore();

        api.getConfig.mockRejectedValueOnce(error);
        await store.ensureConfig(api, 'MTB');
        await store.ensureConfig(api, 'MTB');
        expect(api.getConfig).toHaveBeenCalledTimes(1);
        expect(store.availability.value.MTB).toBe('error');
        expect(store.isEntryVisible('MTB')).toBe(false);
        await store.load(api, 'MTB', sample.view.patientId);
        expect(api.getConfig).toHaveBeenCalledTimes(2);
        expect(store.status.value).toBe('current');
    });

    it('should not cache an unauthenticated probe', async () => {
        const { api } = apiFor(sample);
        const store = createSimilarityWorkspaceStore();

        api.getConfig.mockRejectedValueOnce({ status: 401 });
        await store.ensureConfig(api, 'MTB');
        expect(store.availability.value.MTB).toBeUndefined();
        await store.ensureConfig(api, 'MTB');
        expect(api.getConfig).toHaveBeenCalledTimes(2);
        expect(store.isEntryVisible('MTB')).toBe(true);
    });

    it.each([403, 500])('should ignore a superseded probe failure with HTTP %s', async (status) => {
        const { api } = apiFor(sample);
        const store = createSimilarityWorkspaceStore();
        const response = Promise.withResolvers<typeof sample.config>();

        api.getConfig.mockReturnValueOnce(response.promise);

        const first = store.load(api, 'MTB', sample.view.patientId);

        store.clearResult();
        response.reject({ status });
        await first;
        expect(store.availability.value.MTB).toBeUndefined();
        await store.load(api, 'MTB', sample.view.patientId);
        expect(api.getConfig).toHaveBeenCalledTimes(2);
        expect(store.status.value).toBe('current');
    });

    it('should retain the newer configuration when an older probe finishes later', async () => {
        const { api } = apiFor(sample);
        const store = createSimilarityWorkspaceStore();
        const response = Promise.withResolvers<typeof sample.config>();

        api.getConfig.mockReturnValueOnce(response.promise);

        const first = store.load(api, 'MTB', 'old-patient');

        await store.load(api, 'MTB', sample.view.patientId);
        response.reject({ status: 403 });
        await first;
        expect(store.availability.value.MTB).toBe('yes');
        expect(store.status.value).toBe('current');
        await store.ensureConfig(api, 'MTB');
        expect(api.getConfig).toHaveBeenCalledTimes(2);
    });

    it('should not cache a superseded configuration retry during backoff', async () => {
        vi.useFakeTimers();

        try {
            const { api } = apiFor(sample);
            const store = createSimilarityWorkspaceStore();

            api.getConfig.mockRejectedValueOnce({ status: 503 });

            const pending = store.load(api, 'MTB', sample.view.patientId);

            await vi.advanceTimersByTimeAsync(0);
            store.clearResult();
            await vi.advanceTimersByTimeAsync(1000);
            await pending;
            expect(store.availability.value.MTB).toBeUndefined();
            await store.ensureConfig(api, 'MTB');
            expect(api.getConfig).toHaveBeenCalledTimes(2);
            expect(store.isEntryVisible('MTB')).toBe(true);
        } finally {
            vi.useRealTimers();
        }
    });

    it('should cache a contract mismatch as not enabled', async () => {
        const { api } = apiFor(sample);
        const store = createSimilarityWorkspaceStore();

        api.getConfig.mockResolvedValueOnce({ ...sample.config, contract: 'incompatible' } as never);
        await store.ensureConfig(api, 'MTB');
        await store.load(api, 'MTB', sample.view.patientId);
        expect(api.getConfig).toHaveBeenCalledTimes(1);
        expect(store.availability.value.MTB).toBe('no');
        expect(store.message.value).toContain('nicht freigeschaltet');
    });

    it('should retain a failed search message after replacing feature choices with a preset', async () => {
        const { api } = apiFor(sample);
        const store = createSimilarityWorkspaceStore();

        await store.load(api, 'MTB', sample.view.patientId);

        const feature = sample.view.queryFeatures.find((entry) => entry.settable)!;

        await store.setFeatureState(feature.id, 'MUST');
        api.search.mockRejectedValueOnce(new Error('Suche fehlgeschlagen'));
        await store.setPreset(sample.descriptor.presets.find((preset) => preset.id !== store.profile.value!.preset)!.id);
        expect(store.status.value).toBe('error');
        expect(store.message.value).toBe('Die Suche konnte nicht ausgeführt werden.');
        expect(store.message.value).not.toContain('ersetzt');
    });
});

it('should clear workspace data and cached availability when authentication ends', async () => {
    const { api } = apiFor(sample);
    let auth!: ReturnType<typeof injectAuthStore>;
    const host = defineComponent({ setup: () => () => h('div') });
    const { wrapper, pinia } = mountComponent(host, {}, {}, {
        onApp(app) {
            auth = injectAuthStore(undefined, app);
        },
    });
    const store = injectSimilarityWorkspaceStore(wrapper.vm.$.appContext.app)(pinia);

    auth.accessToken = 'session-token';
    await store.load(api, 'MTB', sample.view.patientId);
    await store.openComparison(store.result!.results[0]!);
    expect(store.availability.MTB).toBe('yes');
    expect(store.result).not.toBeNull();
    expect(store.comparison).not.toBeNull();

    await auth.logout({ revoke: false });

    expect(store.result).toBeNull();
    expect(store.view).toBeNull();
    expect(store.profile).toBeNull();
    expect(store.comparison).toBeNull();
    expect(store.availability).toEqual({});
    await store.ensureConfig(api, 'MTB');
    expect(api.getConfig).toHaveBeenCalledTimes(2);
});

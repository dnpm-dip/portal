import { readFileSync } from 'node:fs';
import { compileStyle, parse } from '@vue/compiler-sfc';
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
import {
    DSimilarityEqualizerColumn,
    DSimilarityIndexStrip,
    DSimilarityRadar,
    DSimilarityResultRow,
    DSimilarityStatusBar,
    DSimilarityWorkspace,
} from '../../../src/components/similarity';
import { createSimilarityWorkspaceStore, injectSimilarityWorkspaceStore } from '../../../src/stores/similarity-workspace';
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
    it('should inherit the theme muted colour in child text and headings', async () => {
        const { api } = apiFor(sample);
        const { wrapper } = mountComponent(DSimilarityWorkspace, {
            api, 
            useCase: 'MTB', 
            patientId: sample.view.patientId, 
        });

        await flushPromises();

        const source = readFileSync('src/components/similarity/DSimilarityWorkspace.vue', 'utf8');
        const { descriptor } = parse(source);
        const scope = Object.keys(wrapper.attributes()).find((attribute) => attribute.startsWith('data-v-'))!;
        const style = document.createElement('style');

        style.textContent = `.text-fg-muted, .section-label { color: var(--vc-color-fg-muted); }\n${compileStyle({
            source: descriptor.styles[0]!.content, 
            filename: 'workspace.vue', 
            id: scope, 
            scoped: true, 
        }).code}`;
        document.head.append(style);

        const host = document.createElement('div');

        host.style.setProperty('--vc-color-fg-muted', 'rgb(90, 100, 110)');
        host.style.setProperty('--vc-color-fg', 'rgb(10, 20, 30)');
        host.append(wrapper.element);
        document.body.append(host);

        try {
            expect(getComputedStyle(wrapper.get('header p').element).color).toBe('rgb(90, 100, 110)');
            expect(getComputedStyle(wrapper.get('h2').element).color).toBe('rgb(90, 100, 110)');
        } finally {
            host.remove();
            style.remove();
        }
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

    it('should focus results and scroll only once after retrying a search', async () => {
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
        expect(wrapper.find('section[tabindex="-1"][aria-label="Ähnliche Patienten"]').exists()).toBe(true);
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

    it('should expose score and preset values without a title tooltip', () => {
        const row = sample.result.results[0];
        const rendered = mountComponent(DSimilarityResultRow, { row, descriptor: sample.descriptor }).wrapper;

        expect(rendered.text()).toContain(`Rangwert ${row.S.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`);

        const spec = sample.descriptor.parameters.find((parameter) => parameter.kind === 'WEIGHT_STEP')!;
        const column = mountComponent(DSimilarityEqualizerColumn, {
            spec, 
            value: spec.options![2].value, 
            preset: spec.options![1].value, 
        }).wrapper;

        expect(column.get('[role="slider"]').attributes('aria-valuetext')).toBe(`${spec.options![2].label}; Vorgabe: ${spec.options![1].label}`);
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
    it.each([400, 403, 404, 500, 503])('should cache a failed configuration probe with HTTP %s until reset', async (status) => {
        const client = createFakeClient({ handlers: { 'GET /mtb/similarity/config': () => fakeResponse(status) } });
        const api = new SimilarityAPI({ client, useCase: 'mtb' });
        const store = createSimilarityWorkspaceStore();

        await store.ensureConfig(api, 'MTB');
        store.clearResult();
        await store.ensureConfig(api, 'MTB');
        expect(client.requests).toHaveLength(1);
        expect(store.availability.value.MTB).toBe('no');
        store.reset();
        await store.ensureConfig(api, 'MTB');
        expect(client.requests).toHaveLength(2);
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

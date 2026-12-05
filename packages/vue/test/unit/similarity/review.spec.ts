import { installSimilarityRegistry } from '../../../src/components/similarity/registry';
import vuecs from '@vuecs/core';
import DSimilarityCompare from '../../../src/components/similarity/DSimilarityCompare.vue';
import DSimilarityControlEnum from '../../../src/components/similarity/DSimilarityControlEnum.vue';
import DSimilarityControlNumber from '../../../src/components/similarity/DSimilarityControlNumber.vue';
import DSimilarityEqualizerColumn from '../../../src/components/similarity/DSimilarityEqualizerColumn.vue';
import DSimilarityGenericExplanation from '../../../src/components/similarity/DSimilarityGenericExplanation.vue';
import DSimilarityIndexStrip from '../../../src/components/similarity/DSimilarityIndexStrip.vue';
import DSimilarityParameterPanel from '../../../src/components/similarity/DSimilarityParameterPanel.vue';
import DSimilarityPresetPicker from '../../../src/components/similarity/DSimilarityPresetPicker.vue';
import DSimilarityRadar from '../../../src/components/similarity/DSimilarityRadar.vue';
import DSimilarityResultRow from '../../../src/components/similarity/DSimilarityResultRow.vue';
import DSimilarityRowItems from '../../../src/components/similarity/DSimilarityRowItems.vue';
/* eslint-disable vue/one-component-per-file */
import { toCompactRow } from '@similarity-test-utils';
import {
    describe,
    expect,
    it,
    vi,
} from 'vitest';
import { flushPromises } from '@vue/test-utils';
import { createSSRApp, defineComponent, h } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { 
    DSimilarityWorkspace, 
    createSimilarityRegistry, 
    injectSimilarityRegistry, 
} from '../../../src/components/similarity';
import { createPinia } from 'pinia';
import { createSimilarityWorkspaceStore } from '../../../src/stores/similarity-workspace/module';
import { installSimilarityWorkspaceStore, useSimilarityWorkspaceStore } from '../../../src/stores/similarity-workspace';
import { mountComponent } from '../../../src/testing';
import { apiFor, cases, comparisonFor } from './helpers';

const fixture = cases[0];

it('review 1: the last positive tower clamps ArrowDown, Home and lowest segment', async () => {
    const weights = fixture.descriptor.parameters.filter((p) => p.kind === 'WEIGHT_STEP');
    const parameters = { ...fixture.view.request.parameters, ...Object.fromEntries(weights.map((p, i) => [p.id, i ? 0 : 1])) };
    const { wrapper } = mountComponent(DSimilarityParameterPanel, { descriptor: fixture.descriptor, parameters });
    const column = wrapper.findAllComponents(DSimilarityEqualizerColumn).find((c) => c.props('spec').id === weights[0].id)!;

    expect(column.props('minimum')).toBe(1);
    await column.get('[role=slider]').trigger('keydown', { key: 'ArrowDown' });
    await column.get('[role=slider]').trigger('keydown', { key: 'Home' });
    await column.findAll('[data-segment]')[0].trigger('click');
    expect(wrapper.emitted('update:parameter')).toBeUndefined();
    wrapper.unmount();
});
it('review 1/5: rerank RangeError re-queries and exposes server issues without rejecting', async () => {
    const { api } = apiFor(fixture);
    const registry = createSimilarityRegistry();
    const store = createSimilarityWorkspaceStore({ registry });

    await store.load(api, 'MTB', fixture.view.patientId);

    const aggregator = { ...registry.aggregators.get('WEIGHTED_SUM'), needsRequery: () => false };

    vi.spyOn(registry.aggregators, 'get').mockReturnValue(aggregator);

    const weights = fixture.descriptor.parameters.filter((p) => p.kind === 'WEIGHT_STEP');

    for (const weight of weights.slice(1)) {
        await store.setParameter(weight.id, 0);
    }

    api.search.mockRejectedValueOnce({ response: { status: 400, data: { issues: [{ details: 'Ein Gewicht muss positiv sein.' }] } } });
    await expect(store.setParameter(weights[0].id, 0)).resolves.toBeUndefined();
    expect(api.search).toHaveBeenCalledTimes(2);
    expect(store.status.value).toBe('error');
    expect(store.message.value).toBe('Ein Gewicht muss positiv sein.');
});
it('review 2/6/7: workspace loads once and forwards both comparison scopes, Escape restores row focus', async () => {
    const { api } = apiFor(fixture);
    const summary = vi.fn(({ summary, variant: _variant }: { summary: unknown, variant: string }) => h('p', JSON.stringify(summary)));
    const overview = vi.fn((_scope: unknown) => h('p', 'Übersicht'));
    const host = defineComponent({
        setup: () => () => h(DSimilarityWorkspace, {
            api,
            useCase: 'MTB',
            patientId: fixture.view.patientId,
        }, {
            summary,
            overview,
        }),
    });
    const { wrapper } = mountComponent(host);

    await flushPromises();
    expect(api.getIndexPatient).toHaveBeenCalledTimes(1);
    expect(api.search).toHaveBeenCalledTimes(1);
    expect(summary.mock.calls.some(([scope]) => scope.variant === 'compact')).toBe(true);
    expect(summary.mock.calls.some(([scope]) => scope.variant === 'full')).toBe(true);
    expect(overview).toHaveBeenCalledWith(expect.objectContaining({ variant: 'compact' }));

    const button = wrapper.findAll('button').find((b) => b.text() === 'Vergleichen')!;

    document.body.append(wrapper.element);
    button.element.focus(); await button.trigger('click');

    const dialog = wrapper.getComponent(DSimilarityCompare);

    expect(dialog.props('patient')).toEqual(fixture.view.patient);
    expect(dialog.text()).toContain('Indexpatient');
    expect(dialog.text()).toContain('Vergleichsfall');
    expect(summary.mock.calls.some(([scope]) => JSON.stringify(scope.summary) === JSON.stringify(fixture.view.patient) && scope.variant === 'full')).toBe(true);
    expect(summary.mock.calls.at(-1)![0].summary).toEqual(fixture.result.results[0].summary);
    expect(summary.mock.calls.at(-1)![0].variant).toBe('full');
    await dialog.get('[role=dialog]').trigger('keydown', { key: 'Escape' });
    expect(wrapper.findComponent(DSimilarityCompare).exists()).toBe(false);
    expect(document.activeElement).toBe(button.element);
    wrapper.unmount();
});
it('review 6: SSR makes no service calls', async () => {
    const { api } = apiFor(fixture);
    const app = createSSRApp(DSimilarityWorkspace, {
        api,
        useCase: 'MTB',
        patientId: fixture.view.patientId,
    });

    app.use(createPinia());
    app.use(vuecs);
    installSimilarityRegistry(app);
    installSimilarityWorkspaceStore(app);
    await renderToString(app);
    expect(api.getConfig).not.toHaveBeenCalled();
    expect(api.getIndexPatient).not.toHaveBeenCalled();
    expect(api.search).not.toHaveBeenCalled();
});
it('review 3/15: presets and ENUM selections have visible checks and distinct classes', () => {
    const preset = mountComponent(DSimilarityPresetPicker, { descriptor: fixture.descriptor, value: fixture.view.defaultPreset }).wrapper;

    expect(preset.get('[role=group]').attributes('aria-label')).toBe('Vorgaben');

    const selected = preset.get('[aria-pressed=true]');

    expect(selected.html()).toContain('fa6-solid:check');
    expect(selected.classes()).not.toEqual(preset.get('[aria-pressed=false]').classes());

    const spec = fixture.descriptor.parameters.find((p) => p.kind === 'ENUM')!;
    const control = mountComponent(DSimilarityControlEnum, { spec, value: spec.default }).wrapper;
    const chosen = control.findAll('button').find((b) => b.attributes('aria-checked') === 'true' || b.attributes('aria-pressed') === 'true')!;

    expect(chosen.html()).toContain('fa6-solid:check');
    expect(chosen.classes()).toContain('font-semibold');
    preset.unmount(); control.unmount();
});
it('review 4: feature states have German visible and accessible names', async () => {
    const feature = fixture.view.queryFeatures.find((f) => f.settable)!;
    const { wrapper } = mountComponent(DSimilarityIndexStrip, {
        descriptor: fixture.descriptor,
        features: [feature],
        states: {},
    });

    for (const [state, label] of Object.entries({
        ON: 'berücksichtigt',
        MUST: 'muss übereinstimmen',
        IGNORE: 'nicht berücksichtigt',
    })) {
        await wrapper.setProps({ states: { [feature.id]: state } });

        if (state !== 'ON') {
            expect(wrapper.get('button').text()).toContain(label);
        }

        expect(wrapper.get('button').attributes('aria-label')).toContain(label);
    }

    wrapper.unmount();
});
it('review 13: lower-case use cases share caches, sites and uppercase request bodies', async () => {
    const { api } = apiFor(fixture);
    const store = createSimilarityWorkspaceStore({ registry: createSimilarityRegistry() });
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

    await store.ensureConfig(api, 'mtb'); await store.ensureConfig(api, 'MTB');
    expect(api.getConfig).toHaveBeenCalledTimes(1);
    await store.ensureLocalSite(site, 'mtb'); await store.ensureLocalSite(site, 'MTB');
    expect(site.getItems).toHaveBeenCalledExactlyOnceWith('mtb');
    expect(store.isEntryVisible('mtb', 'own')).toBe(true);
    expect(store.isEntryVisible('MTB', 'own')).toBe(true);
    await store.load(api, 'mtb', fixture.view.patientId);
    expect(api.search.mock.calls[0][0].useCase).toBe('MTB');
});
it('review 7 G1.5: customised follows parameter equality and feature-state changes', async () => {
    const { api } = apiFor(fixture);
    let store: ReturnType<typeof useSimilarityWorkspaceStore>;
    const host = defineComponent({
        setup() {
            store = useSimilarityWorkspaceStore();

            return () => h(DSimilarityWorkspace, {
                api,
                useCase: 'MTB',
                patientId: fixture.view.patientId,
            });
        },
    });
    const { wrapper } = mountComponent(host);

    await flushPromises();

    const customised = () => wrapper.getComponent(DSimilarityPresetPicker).props('customised');
    const spec = fixture.descriptor.parameters.find((p) => p.kind === 'ENUM')!;
    const original = store!.profile!.parameters[spec.id];

    expect(customised()).toBe(false);
    await store!.setParameter(spec.id, spec.options!.find((o) => o.value !== original)!.value);
    expect(customised()).toBe(true);
    await store!.setParameter(spec.id, original);
    expect(customised()).toBe(false);
    await store!.setFeatureState(fixture.view.queryFeatures.find((f) => f.settable)!.id, 'IGNORE');
    expect(customised()).toBe(true);
    wrapper.unmount();
});
describe.each(['Suche', 'Laden'])('review 5: %s fallback messages', (operation) => {
    it.each([undefined, 500])('uses German fallback for status %s', async (status) => {
        const { api } = apiFor(fixture);
        const store = createSimilarityWorkspaceStore({ registry: createSimilarityRegistry() });
        const error = { message: 'English transport text', response: { status } };

        if (operation === 'Suche') {
            api.search.mockRejectedValue(error);
        } else {
            api.getIndexPatient.mockRejectedValue(error);
        }

        await store.load(api, 'MTB', fixture.view.patientId);
        expect(store.message.value).toBe(operation === 'Suche' ? 'Die Suche konnte nicht ausgeführt werden.' : 'Die Daten konnten nicht geladen werden.');
    });
});
it('review 9: radar clamps the last weight and disables axes with enabledWhen', async () => {
    const descriptor = structuredClone(fixture.descriptor);
    const weights = descriptor.parameters.filter((p) => p.kind === 'WEIGHT_STEP');
    const parameters = { ...fixture.view.request.parameters, ...Object.fromEntries(weights.map((p, i) => [p.id, i ? 0 : 1])) };
    const { wrapper } = mountComponent(DSimilarityRadar, { descriptor, parameters });
    const circle = wrapper.findAll('circle')[0];

    await circle.trigger('keydown', { key: 'Home' });
    await circle.trigger('keydown', { key: 'ArrowDown' });
    vi.spyOn(wrapper.get('svg').element, 'getBoundingClientRect').mockReturnValue({
        left: 0,
        top: 0,
        width: 200,
        height: 200,
    } as DOMRect);
    await wrapper.get('svg').trigger('pointerdown', {
        clientX: 100,
        clientY: 99,
        pointerId: 1,
    });
    expect(wrapper.emitted('update:parameter')).toBeUndefined();
    weights[0].enabledWhen = { parameter: 'switch', notEquals: false };
    await wrapper.setProps({ descriptor, parameters: { ...parameters, switch: false } });
    expect(circle.attributes('aria-disabled')).toBe('true');
    expect(circle.attributes('tabindex')).toBe('-1');
    await circle.trigger('keydown', { key: 'ArrowUp' });
    await wrapper.get('svg').trigger('pointerdown', {
        clientX: 100,
        clientY: 30,
        pointerId: 1,
    });
    expect(wrapper.emitted('update:parameter')).toBeUndefined();
    weights.forEach((p) => {
        p.options = p.options!.slice(0, 3);
    });
    await wrapper.setProps({ descriptor: structuredClone(descriptor) });
    expect(wrapper.findAll('polygon:not([data-preset])')).toHaveLength(3);
    wrapper.unmount();
});
it('should leave constraint announcements to the store message', () => {
    const rd = cases[1];
    const parameters = { ...rd.view.request.parameters, ...Object.fromEntries(rd.config.filterConstraints[0].parameters.map((id) => [id, false])) };
    const { wrapper } = mountComponent(DSimilarityParameterPanel, {
        descriptor: rd.descriptor,
        parameters,
        filters: rd.config.filters,
        filterConstraints: rd.config.filterConstraints,
    });

    expect(wrapper.find('[role=alert]').exists()).toBe(false);
    wrapper.unmount();
});
it('review 7 G1.16: a custom renderer leaves the other modality generic in the same dialog', () => {
    const row = structuredClone(fixture.explained.row);
    const custom = defineComponent({ setup: () => () => h('p', 'Spezialansicht') });

    row.modalities[0].explanation.notes = [{
        code: 'a',
        text: 'Erste generisch',
        tone: 'INFO',
        inRow: false,
        group: null,
    }];
    row.modalities[1].explanation.notes = [{
        code: 'b',
        text: 'Zweite generisch',
        tone: 'INFO',
        inRow: false,
        group: null,
    }];

    const { wrapper } = mountComponent(DSimilarityCompare, {
        descriptor: fixture.descriptor,
        comparison: comparisonFor(fixture, row),
        patient: fixture.view.patient,
    }, {}, {
        onApp: (app) => {
            injectSimilarityRegistry(app).renderers.register({
                metricId: fixture.descriptor.id,
                version: fixture.descriptor.version,
                modality: row.modalities[0].modality,
            }, custom);
        },
    });

    expect(wrapper.text()).toContain('Spezialansicht');
    expect(wrapper.text()).not.toContain('Erste generisch');
    expect(wrapper.text()).toContain('Zweite generisch');
    wrapper.unmount();
});
it('review 14/7: generic dialog shows codes, scores, relation levels, unused facts; row chips filter inRow', async () => {
    const explanation = {
        matches: [
            {
                query: {
                    id: null,
                    display: 'Indexmerkmal',
                    code: 'Q',
                    detail: null,
                },
                candidate: {
                    id: null,
                    display: 'Fallmerkmal',
                    code: 'C',
                    detail: null,
                },
                relation: {
                    code: 'X',
                    text: 'Verwandt',
                    tone: 'PARTIAL',
                    level: 2,
                },
                score: 0.1254,
                inRow: true,
                group: null,
            },
            {
                query: null,
                candidate: {
                    id: null,
                    display: 'Verborgener Match',
                    code: null,
                    detail: null,
                },
                relation: null,
                score: null,
                inRow: false,
                group: null,
            },
        ],
        facts: [
            {
                key: 'a',
                label: 'Messwert',
                query: { display: 'eins', code: '1' },
                candidate: { display: 'zwei', code: '2' },
                score: 0.5,
                used: false,
                inRow: true,
                group: null,
            },
            {
                key: 'b',
                label: 'Verborgener Fakt',
                query: null,
                candidate: null,
                score: null,
                used: false,
                inRow: false,
                group: null,
            },
        ],
        notes: [],
        extra: null,
    };
    const { wrapper } = mountComponent(DSimilarityGenericExplanation, { explanation });

    expect(wrapper.text()).toContain('Indexmerkmal (Q) / Fallmerkmal (C)');
    expect(wrapper.get('[data-tone=PARTIAL]').attributes('title')).toBe('Teilwert 0,13 · Vergleichsstufe 2');
    expect(wrapper.text()).not.toContain('Stufe 2');
    expect(wrapper.findAll('[title]').some((item) => item.attributes('title') === 'Teilwert 0,50')).toBe(true);
    expect(wrapper.text()).toContain('(nicht gewertet)');
    wrapper.unmount();

    const chips = mountComponent(DSimilarityRowItems, { items: [toCompactRow({ ...fixture.explained.row, explanation }).rowItems!] }).wrapper;

    expect(chips.text()).toContain('Indexmerkmal · Verwandt');
    expect(chips.text()).toContain('Messwert: eins / zwei');
    expect(chips.text()).not.toContain('Verborgener');
    expect(chips.text()).not.toContain('Wert:');
    expect(chips.text()).not.toContain('Stufe');
    expect(chips.text()).not.toContain('(Q)');
    expect(chips.text()).not.toContain('(nicht gewertet)');
    chips.unmount();
});
it('should expose safe ARIA values for an unknown weight option', () => {
    const spec = fixture.descriptor.parameters.find((p) => p.kind === 'WEIGHT_STEP')!;
    const column = mountComponent(DSimilarityEqualizerColumn, { spec, value: 'unknown' }).wrapper;

    expect(column.get('[role=slider]').attributes('aria-valuenow')).toBe('0');
    expect(column.get('[role=slider]').attributes('aria-valuetext')).toBe(spec.options![0].label);

    const row = fixture.result.results[0];
    const rendered = mountComponent(DSimilarityResultRow, { descriptor: fixture.descriptor, row }).wrapper;

    expect(rendered.findAll('[role=img]')).toHaveLength(0);
    column.unmount(); rendered.unmount();
});
it('review 10: numeric bounds clamp and other invalid input resets to the profile value', async () => {
    const spec = cases[3].descriptor.parameters.find((p) => p.kind === 'INTEGER')!;
    const { wrapper } = mountComponent(DSimilarityControlNumber, { spec, value: 2 });
    const input = wrapper.get('input');

    await input.setValue(String(spec.max! + 1));
    expect(wrapper.emitted('update:value')!.at(-1)).toEqual([spec.max]);
    await input.setValue(String(spec.min! - 1));
    expect(wrapper.emitted('update:value')!.at(-1)).toEqual([spec.min]);
    await input.setValue('2.5');
    expect(input.element.value).toBe('2');
    await input.setValue('');
    expect(input.element.value).toBe('2');
    expect(wrapper.emitted('update:value')).toHaveLength(2);
    wrapper.unmount();
});
it('review 11: invalid limits and labels leave profile and requests unchanged, input resets', async () => {
    const { api } = apiFor(fixture);
    let store: ReturnType<typeof useSimilarityWorkspaceStore>;
    const host = defineComponent({
        setup() {
            store = useSimilarityWorkspaceStore();

            return () => h(DSimilarityWorkspace, {
                api,
                useCase: 'mtb',
                patientId: fixture.view.patientId,
            });
        },
    });
    const { wrapper } = mountComponent(host);

    await flushPromises();

    const { limit } = (store!);
    const label = store!.minLabel;
    const input = wrapper.get('input[type=number][max]');

    for (const n of [0, -1, 1.5, fixture.config.limits.maxLimit + 1, NaN, Infinity]) {
        await store!.setLimit(n);
    }

    await store!.setMinLabel('absent');

    for (const value of ['', '0', String(fixture.config.limits.maxLimit + 1)]) {
        await input.setValue(value);
        await flushPromises();
        expect((input.element as HTMLInputElement).value).toBe(String(limit));
    }

    expect(store!.limit).toBe(limit);
    expect(store!.minLabel).toBe(label);
    expect(api.search).toHaveBeenCalledTimes(1);
    wrapper.unmount();
});
it('should retry transient configuration failures and recover on another load', async () => {
    vi.useFakeTimers();

    try {
        const { api } = apiFor(fixture);
        const store = createSimilarityWorkspaceStore({ registry: createSimilarityRegistry() });

        api.getConfig.mockRejectedValue({ status: 503 });

        const pending = store.load(api, 'mtb', fixture.view.patientId);

        await vi.advanceTimersByTimeAsync(4999);
        expect(api.getConfig).toHaveBeenCalledTimes(5);
        await vi.advanceTimersByTimeAsync(1); await pending;
        expect(api.getConfig).toHaveBeenCalledTimes(6);
        expect(store.message.value).toBe('Die Suche nach ähnlichen Patienten ist gerade nicht erreichbar.');
        expect(store.availability.value.MTB).toBe('error');
        api.getConfig.mockResolvedValue(fixture.config);
        await store.load(api, 'mtb', fixture.view.patientId);
        expect(store.status.value).toBe('current');
        expect(api.getConfig).toHaveBeenCalledTimes(7);
        store.reset(); api.getConfig.mockRejectedValue({ status: 403 });
        await store.load(api, 'mtb', fixture.view.patientId);
        expect(store.message.value).toBe('Die Suche nach ähnlichen Patienten ist an diesem Standort nicht freigeschaltet.');
    } finally {
        vi.useRealTimers();
    }
});
it('review 16: changing parameters during the first search preserves the index view request', async () => {
    const { api } = apiFor(fixture);
    const store = createSimilarityWorkspaceStore({ registry: createSimilarityRegistry() });
    const pendingResponse = Promise.withResolvers<typeof fixture.result>();

    api.search.mockReturnValueOnce(pendingResponse.promise);

    const pending = store.load(api, 'MTB', fixture.view.patientId);

    await flushPromises();

    const original = structuredClone(store.view.value!.request);
    const spec = fixture.descriptor.parameters.find((p) => p.kind === 'ENUM')!;

    await store.setParameter(spec.id, spec.options!.find((o) => o.value !== original.parameters[spec.id])!.value);
    expect(store.view.value!.request).toEqual(original);
    pendingResponse.resolve(fixture.result); await pending;
});
it.each(['setParameter', 'setPreset', 'setFeatureState', 'setMinLabel', 'setLimit', 'apply'] as const)('review 1: %s handles unexpected errors without rejecting', async (action) => {
    const { api } = apiFor(fixture);
    const store = createSimilarityWorkspaceStore({ registry: createSimilarityRegistry() });

    await store.load(api, 'MTB', fixture.view.patientId);
    Object.defineProperty(store.descriptor.value!, 'constraints', {
        get() {
            throw new Error('English plugin failure');
        },
    });

    const actions = {
        setParameter: () => store.setParameter('weight.entity', 1),
        setPreset: () => store.setPreset(fixture.view.defaultPreset),
        setFeatureState: () => store.setFeatureState(fixture.view.queryFeatures.find((f) => f.settable)!.id, 'IGNORE'),
        setMinLabel: () => store.setMinLabel(fixture.view.request.minLabel),
        setLimit: () => store.setLimit(2),
        apply: () => store.apply(),
    };

    await expect(actions[action]()).resolves.toBeUndefined();
    expect(store.status.value).toBe('error');
    expect(store.message.value).toBe('Die Suche konnte nicht ausgeführt werden.');
});
describe.each(cases)('review 7 G1.17 $name', (sample) => {
    it('sends exact preset and non-weight override request strings', async () => {
        const { api } = apiFor(sample);
        const store = createSimilarityWorkspaceStore({ registry: createSimilarityRegistry() });

        await store.load(api, sample.config.useCase, sample.view.patientId);

        const preset = sample.descriptor.presets[0];
        const expected = `{"contract":"v0.3","useCase":"${sample.config.useCase}","indexPatientId":"${sample.view.patientId}","metric":"${sample.descriptor.id}","preset":"${preset.id}","parameters":{},"minLabel":"${store.minLabel.value}","limit":${store.limit.value}}`;

        await store.setPreset(preset.id);
        expect(JSON.stringify(api.search.mock.calls.at(-1)![0])).toBe(expected);

        const spec = sample.descriptor.parameters.find((p) => p.kind !== 'WEIGHT_STEP' && p.visibility !== 'HIDDEN');

        if (!spec) {
            expect(sample.descriptor.parameters.filter((p) => p.visibility !== 'HIDDEN')).toHaveLength(0);

            return;
        }

        const current = store.profile.value!.parameters[spec.id];
        let value: unknown;

        if (spec.options) {
            value = spec.options.find((option) => option.value !== current)!.value;
        } else if (spec.kind === 'BOOLEAN') {
            value = !current;
        } else {
            value = Number(current) + (spec.step ?? 1);
        }

        const parameters = { [spec.id]: value };
        const states = JSON.stringify(store.profile.value!.featureStates);
        const full = `{"contract":"v0.3","useCase":"${sample.config.useCase}","indexPatientId":"${sample.view.patientId}","metric":"${sample.descriptor.id}","preset":"${preset.id}","parameters":${JSON.stringify(parameters)},"featureStates":${states},"minLabel":"${store.minLabel.value}","limit":${store.limit.value}}`;

        await store.setParameter(spec.id, value);
        expect(JSON.stringify(api.search.mock.calls.at(-1)![0])).toBe(full);
    });
});

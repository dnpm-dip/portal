import DSimilarityCompare from '../../../src/components/similarity/DSimilarityCompare.vue';
import DSimilarityControlBoolean from '../../../src/components/similarity/DSimilarityControlBoolean.vue';
import DSimilarityControlEnum from '../../../src/components/similarity/DSimilarityControlEnum.vue';
import DSimilarityControlNumber from '../../../src/components/similarity/DSimilarityControlNumber.vue';
import DSimilarityControlReadOnly from '../../../src/components/similarity/DSimilarityControlReadOnly.vue';
import DSimilarityEqualizerColumn from '../../../src/components/similarity/DSimilarityEqualizerColumn.vue';
import DSimilarityExplanation from '../../../src/components/similarity/DSimilarityExplanation.vue';
import DSimilarityIndexStrip from '../../../src/components/similarity/DSimilarityIndexStrip.vue';
import DSimilarityMetricPicker from '../../../src/components/similarity/DSimilarityMetricPicker.vue';
import DSimilarityParameterPanel from '../../../src/components/similarity/DSimilarityParameterPanel.vue';
import DSimilarityPresetPicker from '../../../src/components/similarity/DSimilarityPresetPicker.vue';
import DSimilarityRadar from '../../../src/components/similarity/DSimilarityRadar.vue';
import DSimilarityResultRow from '../../../src/components/similarity/DSimilarityResultRow.vue';
import DSimilarityShareBar from '../../../src/components/similarity/DSimilarityShareBar.vue';
import DSimilarityStatusBar from '../../../src/components/similarity/DSimilarityStatusBar.vue';
import { similarityColor, similarityIcon  } from '../../../src/components/similarity/icons';
import { stepFromPoint, vertexOf  } from '../../../src/components/similarity/radar-geometry';
/* eslint-disable vue/one-component-per-file */
import {
    describe,
    expect,
    it,
    vi,
} from 'vitest';
import { flushPromises } from '@vue/test-utils';
import { defineComponent, h } from 'vue';
import { z } from 'zod';
import { mountComponent } from '../../../src/testing';
import { DSimilarityWorkspace, defineSimilarityRenderer, injectSimilarityRegistry } from '../../../src/components/similarity';
import { useSimilarityWorkspaceStore } from '../../../src/stores/similarity-workspace';
import { apiFor, cases, comparisonFor } from './helpers';

const emptyExplanation = {
    matches: [],
    facts: [],
    notes: [],
    extra: null,
};

describe.each(cases)('components $name', (fixture) => {
    const {
        descriptor,
        view,
        result,
        config,
    } = fixture;

    it('should follow descriptor weight options and emit each keyboard change once', async () => {
        const { wrapper } = mountComponent(DSimilarityParameterPanel, {
            descriptor,
            parameters: view.request.parameters,
            filters: config.filters,
        });
        const weights = descriptor.parameters.filter((p) => p.kind === 'WEIGHT_STEP' && p.visibility === 'USER');
        const columns = wrapper.findAllComponents(DSimilarityEqualizerColumn);

        expect(columns).toHaveLength(weights.length);

        for (const column of columns) {
            const spec = column.props('spec');
            const slider = column.get('[role=slider]');

            expect(column.findAll('[data-segment]')).toHaveLength(spec.options!.length - 1);
            expect(slider.findAll('button, [tabindex]')).toHaveLength(0);
            expect(column.findAll('[data-segment][aria-hidden="true"]')).toHaveLength(spec.options!.length - 1);
            expect(slider.attributes('aria-valuetext')).toContain(spec.options!.find((o) => o.value === column.props('value'))!.label);
            await slider.trigger('keydown', { key: 'Home' });

            const count = wrapper.emitted('update:parameter')?.length ?? 0;

            await wrapper.setProps({ parameters: { ...view.request.parameters, [spec.id]: spec.options![0].value } });
            expect(slider.attributes('aria-valuenow')).toBe('0');
            expect(slider.attributes('aria-valuetext')).toContain(spec.options![0].label);
            await slider.trigger('keydown', { key: 'ArrowUp' });
            expect(wrapper.emitted('update:parameter')).toHaveLength(count + 1);
            expect(wrapper.emitted('update:parameter')!.at(-1)).toEqual([spec.id, spec.options![1].value]);
            await wrapper.setProps({ parameters: { ...view.request.parameters, [spec.id]: spec.options![1].value } });
            expect(slider.attributes('aria-valuenow')).toBe('1');
            expect(slider.attributes('aria-valuetext')).toContain(spec.options![1].label);
            await slider.trigger('keydown', { key: 'ArrowDown' });
            expect(wrapper.emitted('update:parameter')!.at(-1)).toEqual([spec.id, spec.options![0].value]);
            await wrapper.setProps({ parameters: { ...view.request.parameters, [spec.id]: spec.options![0].value } });

            expect(slider.attributes('aria-valuenow')).toBe('0');
            expect(slider.attributes('aria-valuetext')).toContain(spec.options![0].label);

            const beforeClick = wrapper.emitted('update:parameter')!.length;

            await column.findAll('[data-segment]')[0].trigger('click');
            expect(wrapper.emitted('update:parameter')).toHaveLength(beforeClick + 1);
            expect(wrapper.emitted('update:parameter')!.at(-1)).toEqual([spec.id, spec.options![1].value]);
        }

        wrapper.unmount();
    });
    it('G1.2/G1.3 radar and shares use weights and are hidden without capability', async () => {
        const props = {
            descriptor,
            parameters: view.request.parameters,
            preset: view.request.parameters,
        };
        const radar = mountComponent(DSimilarityRadar, props).wrapper;
        const shares = mountComponent(DSimilarityShareBar, props).wrapper;
        const visible = descriptor.aggregation.kind === 'WEIGHTED_SUM' && descriptor.modalities.length >= 3;

        expect(radar.find('svg').exists()).toBe(visible);
        expect(shares.find('figure').exists()).toBe(visible);

        if (visible) {
            expect(radar.find('[data-preset]').exists()).toBe(false);

            const weight = descriptor.parameters.find((p) => p.kind === 'WEIGHT_STEP')!;

            await radar.setProps({ parameters: { ...view.request.parameters, [weight.id]: 1 } });
            expect(radar.find('[data-preset]').exists()).toBe(true);

            for (const [i, modality] of descriptor.modalities.entries()) {
                const spec = descriptor.parameters.find((p) => p.modality === modality.id && p.kind === 'WEIGHT_STEP')!;
                const value = spec.id === weight.id ? 1 : view.request.parameters[spec.id];
                const index = spec.options!.findIndex((o) => o.value === value);
                const point = vertexOf(index, spec.options!.length - 1, i, descriptor.modalities.length, 70);
                const circle = radar.findAll('circle')[i];

                expect(circle.attributes('aria-label')).toBe(`Radar: ${modality.label}`);

                expect(Number(circle.attributes('cx'))).toBeCloseTo(point.x);
                expect(Number(circle.attributes('cy'))).toBeCloseTo(point.y);
                expect(radar.get('figcaption').text()).toContain(`${modality.label}: ${spec.options![index].label}`);
            }

            vi.spyOn(radar.get('svg').element, 'getBoundingClientRect').mockReturnValue({
                left: 0,
                top: 0,
                width: 200,
                height: 200,
            } as DOMRect);
            await radar.get('svg').trigger('pointerdown', {
                clientX: 100,
                clientY: 30,
                pointerId: 1,
            });
            expect(radar.emitted('update:parameter')!.at(-1)).toEqual([weight.id, weight.options!.at(-1)!.value]);

            const circles = radar.findAll('circle');

            expect(circles).toHaveLength(descriptor.modalities.length);
            await circles[0].trigger('keydown', { key: 'ArrowDown' });
            expect(radar.emitted('update:parameter')).toHaveLength(2);

            const weights = descriptor.modalities.map((m) => {
                const spec = descriptor.parameters.find((p) => p.kind === 'WEIGHT_STEP' && p.modality === m.id)!;

                return descriptor.aggregation.stepWeights![Number(view.request.parameters[spec.id])];
            });
            const segments = shares.findAll('div[aria-hidden] span');

            expect(segments).toHaveLength(weights.filter((w) => w > 0).length);
            weights.filter((w) => w > 0).forEach((w, index) => {
                expect(Number.parseFloat((segments[index].element as HTMLElement).style.width)).toBeCloseTo((100 * w) / weights.reduce((s, v) =>
                    s + v, 0), 3);
            });
        }

        radar.unmount(); shares.unmount();
    });
    it('G1.4 P1-7 descriptor menu selects each state directly and read-only features stay disabled', async () => {
        const { wrapper } = mountComponent(DSimilarityIndexStrip, {
            descriptor,
            features: view.queryFeatures,
            states: {},
        });
        const feature = view.queryFeatures.find((f) => f.settable);

        if (feature && descriptor.featureStates.states.length) {
            const button = wrapper.findAll('button').find((b) => b.text().includes(feature.display))!;

            for (const [index, state] of descriptor.featureStates.states.entries()) {
                await button.trigger('click');
                expect(wrapper.emitted('update:state')?.length ?? 0).toBe(index);
                await wrapper.findAll('[role=menuitemradio]')[index + 1].trigger('click');
                expect(wrapper.emitted('update:state')!.at(-1)).toEqual([feature.id, state]);
                await wrapper.setProps({ states: { [feature.id]: state } });
                expect(button.attributes('aria-label')).toContain(state === 'MUST' ? 'muss übereinstimmen' : 'nicht berücksichtigt');
            }
        } else {
            for (const button of wrapper.findAll('button')) {
                expect(button.attributes()).toHaveProperty('disabled');
            }
        }

        await wrapper.setProps({ features: [] });
        expect(wrapper.find('section').exists()).toBe(false);
        wrapper.unmount();
    });
    it('G1.5 preset labels, selection, customised indicator', async () => {
        const { wrapper } = mountComponent(DSimilarityPresetPicker, {
            descriptor,
            value: view.defaultPreset,
            customised: true,
            parametersCustomised: true,
        });

        expect(wrapper.text()).toContain('angepasst');

        const selected = wrapper.get('[aria-pressed=true]');

        expect(selected.html()).toContain('fa6-solid:check');

        for (const other of wrapper.findAll('[aria-pressed=false]')) {
            expect(other.classes()).not.toContain('font-semibold');
            expect(other.html()).not.toContain('fa6-solid:check');
        }


        for (const preset of descriptor.presets) {
            expect(wrapper.text()).toContain(preset.label);
        }

        await wrapper.findAll('button')[0].trigger('click');
        expect(wrapper.emitted('update:value')).toEqual([[descriptor.presets[0].id]]);
        wrapper.unmount();
    });
    it('G1.6 row label, bars, null states, summary and only inRow items', async () => {
        const row = structuredClone(result.results[0]);
        const { wrapper } = mountComponent(DSimilarityResultRow, { descriptor, row });
        const label = descriptor.labels.find((l) => l.id === row.label)!;

        expect(wrapper.text()).toContain(`${label.symbol ? `${label.symbol} ` : ''}${label.text}`);

        for (const modality of descriptor.modalities) {
            expect(wrapper.text()).toContain(modality.label);
        }

        const bars = wrapper.findAll('[data-score-bar]');
        const scores = descriptor.modalities.map((m) => row.modalities.find((s) => s.modality === m.id)!);

        expect(bars).toHaveLength(descriptor.modalityScale.kind === 'NONE' ? 0 : scores.filter((s) => s.assessable && s.s !== null).length);

        for (const score of row.modalities) {
            const index = descriptor.modalities.findIndex((m) => m.id === score.modality);

            if (score.assessable && score.s !== null && score.w !== 0 && score.step !== 0 && descriptor.modalityScale.kind !== 'NONE') {
                const block = wrapper.findAll('div.min-w-0.text-xs').find((b) => b.text().includes(descriptor.modalities[index].label))!;

                expect((block.get('[data-score-bar]').element as HTMLElement).style.background).toBe(similarityColor(index));
            }

            for (const note of score.rowItems.notes) {
                expect(wrapper.text()).toContain(note.text);
            }
        }

        if (row.modalities.length) {
            row.modalities[0].w = 1; row.modalities[0].step = 1; row.modalities[0].assessable = false;
            await wrapper.setProps({ row: structuredClone(row) });
            expect(wrapper.get('.similarity-hatched').text()).toBe('–');
            row.modalities[0].assessable = true; row.modalities[0].s = null;
            await wrapper.setProps({ row: structuredClone(row) });
            expect(wrapper.text()).toContain('–');

            const block = wrapper.findAll('div.min-w-0.text-xs').find((b) => b.text().includes(descriptor.modalities[0].label))!;

            expect(block.find('[data-score-bar]').exists()).toBe(false);
        }

        expect(wrapper.text()).toContain('–');
        await wrapper.findAll('button')[0].trigger('click'); expect(wrapper.emitted('compare')).toHaveLength(1);
        wrapper.unmount();
    });
    it('G1.7 compare orders sections, closes on Escape and returns focus', async () => {
        const row = structuredClone(fixture.explained.row);

        row.explanation = {
            ...emptyExplanation,
            notes: [{
                code: 'x',
                text: 'Gesamthinweis',
                tone: 'CONFLICT',
                inRow: false,
                group: null,
            }],
        };
        row.modalities.forEach((m, i) => {
            m.order = row.modalities.length - i;
        });

        const focus = document.createElement('button');

        document.body.append(focus); focus.focus();

        const { wrapper } = mountComponent(DSimilarityCompare, {
            descriptor,
            comparison: comparisonFor(fixture, row),
            patient: view.patient,
        });

        expect(wrapper.findAll('h3')[0].text()).toBe('Einstufung');
        expect(wrapper.text()).toContain('Widerspruch: Gesamthinweis');
        expect(wrapper.findAll('h3').slice(3).map((w) => w.text())).toEqual([...descriptor.modalities].reverse().map((m) => m.label));
        row.modalities.forEach((m) => {
            m.order = 1;
        });
        await wrapper.setProps({ comparison: comparisonFor(fixture, structuredClone(row)) });
        expect(wrapper.findAll('h3').slice(3).map((w) => w.text())).toEqual(descriptor.modalities.map((m) => m.label));
        await wrapper.get('[role=dialog]').trigger('keydown', { key: 'Escape' });
        expect(wrapper.emitted('close')).toHaveLength(1);
        wrapper.unmount(); expect(document.activeElement).toBe(focus); focus.remove();
    });
    it('G1.13 panel placement, hidden and unknown kinds', () => {
        const { wrapper } = mountComponent(DSimilarityParameterPanel, {
            descriptor,
            parameters: view.request.parameters,
            filters: config.filters,
        });
        const specs = [...descriptor.parameters, ...config.filters];

        for (const spec of specs) {
            if (spec.visibility === 'HIDDEN') {
                expect(wrapper.text()).not.toContain(spec.label);
            } else {
                expect(wrapper.text()).toContain(spec.label);
            }
        }

        for (const spec of specs.filter((p) => p.visibility !== 'HIDDEN')) {
            const control = [DSimilarityEqualizerColumn, DSimilarityControlEnum, DSimilarityControlBoolean, DSimilarityControlNumber, DSimilarityControlReadOnly].flatMap((component) => wrapper.findAllComponents(component)).find((c) => c.props('spec')?.id === spec.id);

            expect(control, spec.id).toBeDefined();

            const details = control!.element.closest('details');
            const tower = descriptor.parameters.some((p) => p.kind === 'WEIGHT_STEP' && p.visibility === 'USER' && p.modality === spec.modality);

            const filter = config.filters.some((p) => p.id === spec.id);

            if (spec.kind === 'STRING_LIST' || filter || (spec.visibility === 'USER' && !tower)) {
                expect(details?.querySelector('summary')?.textContent?.trim()).toBe(filter ? 'Fallauswahl' : 'Weitere Einstellungen');
            } else if (spec.visibility === 'ADVANCED') {
                expect(details?.querySelector('summary')?.textContent?.trim()).toBe('Erweitert');
            } else {
                expect(!!details).toBe(spec.kind !== 'WEIGHT_STEP');

                const column = control!.element.closest(spec.kind === 'WEIGHT_STEP' ? '.equalizer-modality' : 'section');

                expect(column?.querySelector(spec.kind === 'WEIGHT_STEP' ? 'h2' : 'h3')?.textContent).toContain(descriptor.modalities.find((m) => m.id === spec.modality)!.label);
            }
        }

        const advanced = specs.filter((p) => p.visibility === 'ADVANCED' && p.kind !== 'STRING_LIST');

        if (advanced.length) {
            expect(wrapper.findAll('details').find((d) => d.get('summary').text() === 'Erweitert')!.attributes('open')).toBeUndefined();
        }

        const unknown = specs.filter((p) => p.visibility !== 'HIDDEN' && ['SLIDER_2D', 'STRING_LIST'].includes(p.kind));

        for (const spec of unknown) {
            expect(wrapper.findAllComponents(DSimilarityControlReadOnly).some((c) => c.props('spec').id === spec.id)).toBe(true);
        }

        wrapper.unmount();
    });
    it('G1.14 complete workspace renders supplied warnings and slot content', async () => {
        const { api } = apiFor(fixture);
        const host = defineComponent({
            setup: () => () => h(DSimilarityWorkspace, {
                api,
                useCase: config.useCase,
                patientId: view.patientId,
            }, {
                summary: () => h('p', 'Patientenzusammenfassung · Fallzusammenfassung'),
                overview: () => h('p', 'Übersicht'),
            }),
        });
        const { wrapper } = mountComponent(host);

        await flushPromises();
        expect(wrapper.text()).toContain('Patientenzusammenfassung');
        expect(wrapper.text()).toContain('Fallzusammenfassung');
        expect(wrapper.text()).toContain('Übersicht');
        expect(wrapper.text()).toContain('Ähnliche Patienten');

        for (const warning of result.warnings) {
            expect(wrapper.text()).toContain(warning.text);
        }

        if (fixture.name === 'unseen-total') {
            expect(wrapper.html()).toContain('fa6-solid:circle');
        }

        for (const row of result.results) {
            const label = descriptor.labels.find((l) => l.id === row.label)!;

            expect(wrapper.text()).toContain(`${label.symbol ? `${label.symbol} ` : ''}${label.text}`);
        }

        if (fixture.name.startsWith('unseen')) {
            expect(wrapper.find('svg').exists()).toBe(false);
            expect(wrapper.findAllComponents(DSimilarityEqualizerColumn)).toHaveLength(0);
        }

        wrapper.unmount();
    });
});

it('G1.2 geometry uses projection, clamps and handles arbitrary axis counts', () => {
    for (const count of [3, 4, 5, 6, 7]) {
        for (let axis = 0; axis < count; axis++) {
            for (let step = 0; step <= 4; step++) {
                const point = vertexOf(step, 4, axis, count, 80);

                expect(Math.hypot(point.x, point.y)).toBeCloseTo(20 * step);
                expect(stepFromPoint(point.x, point.y, 4, axis, count, 80)).toBe(step);
            }
        }
    }

    expect(stepFromPoint(0, -31, 4, 0, 3, 80)).toBe(2);
    expect(stepFromPoint(0, -1000, 4, 0, 3, 80)).toBe(4);
    expect(stepFromPoint(0, 1000, 4, 0, 3, 80)).toBe(0);
});
it('G1.6 PERCENTILE and NONE scales and inRow ordering', async () => {
    const fixture = cases[0]; const row = structuredClone(fixture.result.results[0]);

    row.modalities[0].s = 73; row.modalities[0].assessable = true;
    row.modalities[0].rowItems = {
        matches: [],
        facts: [],
        notes: [
            { text: 'Zuerst', tone: 'INFO' },
            { text: 'Danach', tone: 'INFO' },
        ],
    };

    const descriptor = { ...fixture.descriptor, modalityScale: { kind: 'PERCENTILE', text: null } };
    const { wrapper } = mountComponent(DSimilarityResultRow, { descriptor, row });

    expect((wrapper.findAll('[data-score-bar]')[0].element as HTMLElement).style.width).toBe('73%');
    expect(wrapper.text().indexOf('Zuerst')).toBeLessThan(wrapper.text().indexOf('Danach'));
    expect(wrapper.text()).not.toContain('Verborgen');
    await wrapper.setProps({ descriptor: { ...descriptor, modalityScale: { kind: 'NONE', text: null } } });
    expect(wrapper.findAll('[data-score-bar]')).toHaveLength(0); expect(wrapper.text()).not.toContain('73.0');
    wrapper.unmount();
});
it('G1.13 registered controls and disabled enabledWhen keep their value', async () => {
    const fixture = cases[3]; const descriptor = structuredClone(fixture.descriptor);
    const control = defineComponent({
        props: {
            spec: Object,
            value: null,
            disabled: Boolean,
        },
        setup: (p) => () => h('output', `${p.value}:${p.disabled}`),
    });
    const spec = descriptor.parameters.find((p) => p.kind === 'SLIDER_2D')!;
    const trigger = descriptor.parameters.find((p) => p.kind === 'BOOLEAN')!;

    spec.enabledWhen = { parameter: trigger.id, notEquals: false };

    const { wrapper } = mountComponent(DSimilarityParameterPanel, {
        descriptor,
        parameters: { ...fixture.view.request.parameters, [trigger.id]: false },
    }, {}, {
        onApp: (app) => {
            injectSimilarityRegistry(app).controls.register('SLIDER_2D', control);
        },
    });

    expect(wrapper.findComponent(control).props('disabled')).toBe(true);
    expect(wrapper.findComponent(control).props('value')).toEqual(fixture.view.request.parameters[spec.id]);
    expect(wrapper.emitted('update:parameter')).toBeUndefined();
    wrapper.unmount();
});
it('G1.13 enum ladders and chips, boolean and numeric limits', async () => {
    const fixture = cases[3];

    for (const spec of fixture.descriptor.parameters.filter((p) => p.kind === 'ENUM')) {
        const { wrapper } = mountComponent(DSimilarityControlEnum, { spec, value: spec.default });

        expect(wrapper.find('[role=radiogroup]').exists()).toBe(spec.ordered);

        const selected = wrapper.findAll('button').find((b) => b.attributes('aria-checked') === 'true' || b.attributes('aria-pressed') === 'true')!;

        expect(selected.html()).toContain('fa6-solid:check');
        expect(selected.classes()).toContain('font-semibold');

        for (const other of wrapper.findAll('button').filter((b) => b.element !== selected.element)) {
            expect(other.html()).not.toContain('fa6-solid:check');
            expect(other.classes()).not.toContain('font-semibold');
        }

        await wrapper.findAll('button')[0].trigger('click'); expect(wrapper.emitted('update:value')).toEqual([[spec.options![0].value]]);
        wrapper.unmount();
    }

    const boolean = fixture.descriptor.parameters.find((p) => p.kind === 'BOOLEAN')!;
    const toggle = mountComponent(DSimilarityControlBoolean, { spec: boolean, value: false }).wrapper;

    await toggle.get('input').setValue(true); expect(toggle.emitted('update:value')).toEqual([[true]]); toggle.unmount();

    for (const spec of fixture.descriptor.parameters.filter((p) => ['INTEGER', 'NUMBER'].includes(p.kind))) {
        const { wrapper } = mountComponent(DSimilarityControlNumber, { spec, value: spec.default });
        const input = wrapper.get('input');

        expect(input.attributes('min')).toBe(String(spec.min)); expect(input.attributes('max')).toBe(String(spec.max));
        expect(input.attributes('step')).toBe(String(spec.step ?? (spec.kind === 'INTEGER' ? 1 : 'any')));
        await input.setValue(String(spec.min ?? spec.default));
        expect(wrapper.emitted('update:value')).toBeDefined();
        await input.setValue(String(spec.max! + 1));
        expect(wrapper.emitted('update:value')!.at(-1)).toEqual([spec.max]);
        wrapper.unmount();
    }
});
it('G1.7 generic explanation preserves array and group order including one-sided matches', () => {
    const fixture = cases[0];
    const explanation = {
        ...emptyExplanation,
        matches: [
            {
                query: null,
                candidate: {
                    id: null,
                    display: 'Nur Vergleichsfall',
                    code: null,
                    detail: null,
                },
                relation: null,
                score: null,
                inRow: true,
                group: 'Gruppe B',
            },
            {
                query: {
                    id: null,
                    display: 'Nur Index',
                    code: null,
                    detail: null,
                },
                candidate: null,
                relation: null,
                score: null,
                inRow: true,
                group: 'Gruppe A',
            },
        ],
    };
    const { wrapper } = mountComponent(DSimilarityExplanation, {
        explanation,
        descriptor: fixture.descriptor,
        row: fixture.result.results[0],
    });

    expect(wrapper.findAll('summary').map((w) => w.text())).toEqual(['Nur beim Indexpatienten (1)', 'Nur beim Vergleichsfall (1)']);
    expect(wrapper.findAll('h4').map((w) => w.text())).toEqual(['Gruppe A', 'Gruppe B']);
    expect(wrapper.text()).toContain('Nur Vergleichsfall'); wrapper.unmount();
});
it('G1.12 picker hides a single descriptor and emits metric selection', async () => {
    const { metrics } = cases[0].config;
    const { wrapper } = mountComponent(DSimilarityMetricPicker, { metrics, value: metrics[0].id });

    expect(wrapper.findAll('option').map((o) => o.text())).toEqual(metrics.map((m) => m.label));
    await wrapper.get('select').setValue(metrics[1].id); expect(wrapper.emitted('update:value')).toEqual([[metrics[1].id]]);
    await wrapper.setProps({ metrics: [metrics[0]] }); expect(wrapper.find('select').exists()).toBe(false); wrapper.unmount();
});
it('G1.16 custom renderer checks extra with zod and falls back; specificity and candidate lookup', async () => {
    const fixture = cases[0]; const modality = fixture.descriptor.modalities[0].id;
    const custom = defineComponent({ props: { modality: String }, setup: (p) => () => h('p', `Spezialansicht ${p.modality}`) });
    const renderer = defineSimilarityRenderer(z.object({ valid: z.literal(true) }), custom);
    const explanation = {
        ...emptyExplanation,
        notes: [{
            code: 'x',
            text: 'Generische Ansicht',
            tone: 'INFO',
            inRow: true,
            group: null,
        }],
        extra: { valid: true },
    };
    let registry!: ReturnType<typeof injectSimilarityRegistry>;
    const { wrapper } = mountComponent(DSimilarityExplanation, {
        descriptor: fixture.descriptor,
        row: fixture.explained.row,
        explanation,
        modality,
    }, {}, {
        onApp(app) {
            registry = injectSimilarityRegistry(app); registry.renderers.register({
                metricId: fixture.descriptor.id,
                version: '*',
                modality,
            }, renderer);
        },
    });

    expect(wrapper.text()).toContain('Spezialansicht'); expect(wrapper.text()).not.toContain('Generische Ansicht');
    await wrapper.setProps({ explanation: { ...explanation, extra: { valid: false } } }); expect(wrapper.text()).toContain('Generische Ansicht');
    await wrapper.setProps({ modality: null }); expect(wrapper.findComponent(custom).exists()).toBe(false);

    const exact = {
        metricId: fixture.descriptor.id,
        version: fixture.descriptor.version,
        modality,
    };

    registry.renderers.register(exact, custom); expect(registry.renderers.find(exact.metricId, exact.version, modality)).toBe(custom);
    expect(() => registry.renderers.register(exact, custom)).toThrow();
    registry.renderers.register({ ...exact, modality: '*' }, custom);
    expect(registry.renderers.find(exact.metricId, exact.version, null)).toBe(custom);
    wrapper.unmount();
});
it('G1.17 consecutive mounts own independent registries and control registrations', () => {
    let first!: ReturnType<typeof injectSimilarityRegistry>;
    const custom = defineComponent({ render: () => h('p', 'Eigene Kontrolle') });
    const props = { descriptor: cases[3].descriptor, parameters: cases[3].view.request.parameters };
    const a = mountComponent(DSimilarityParameterPanel, props, {}, {
        onApp(app) {
            first = injectSimilarityRegistry(app); first.controls.register('SLIDER_2D', custom);
        },
    });

    expect(a.wrapper.findComponent(custom).exists()).toBe(true);
    expect(() => first.controls.register('SLIDER_2D', custom)).toThrow(); a.wrapper.unmount();

    const b = mountComponent(DSimilarityParameterPanel, props, {}, {
        onApp(app) {
            const second = injectSimilarityRegistry(app);

            expect(second).not.toBe(first);
            expect(second.controls.get('SLIDER_2D')).toBe(DSimilarityControlReadOnly);
        },
    });

    expect(b.wrapper.findComponent(custom).exists()).toBe(false); b.wrapper.unmount();
    expect(similarityIcon('zz-unknown')).toBe('fa6-solid:circle');
});
it('G1.12 switching metrics re-renders the workspace with one view and one search', async () => {
    const fixture = cases[0]; const toy = cases[2]; const { api } = apiFor(fixture);

    api.getIndexPatient.mockImplementation(async (_id?: string, metric?: string) => metric === toy.view.metric ? toy.view : fixture.view);

    const { wrapper } = mountComponent(DSimilarityWorkspace, {
        api,
        useCase: 'MTB',
        patientId: fixture.view.patientId,
    });

    await flushPromises(); expect(wrapper.findAllComponents(DSimilarityEqualizerColumn).length).toBeGreaterThan(0);
    await wrapper.getComponent(DSimilarityMetricPicker).get('select').setValue(toy.view.metric);
    await flushPromises();
    expect(api.getIndexPatient).toHaveBeenCalledTimes(2); expect(api.search).toHaveBeenCalledTimes(2);
    expect(wrapper.findAllComponents(DSimilarityEqualizerColumn)).toHaveLength(0);
    expect(wrapper.find('svg').exists()).toBe(false); wrapper.unmount();
});
it('G1.15 app-installed custom aggregator is consumed by the mounted workspace store', async () => {
    const fixture = cases[0]; const { api, cfg } = apiFor(fixture);

    cfg.metrics[0].aggregation.kind = 'TEST_AGGREGATOR';

    const needsRequery = vi.fn(() => false);
    let store!: ReturnType<typeof useSimilarityWorkspaceStore>;
    const { wrapper } = mountComponent(DSimilarityWorkspace, {
        api,
        useCase: 'MTB',
        patientId: fixture.view.patientId,
    }, {}, {
        onApp(app) {
            injectSimilarityRegistry(app).aggregators.register({
                kind: 'TEST_AGGREGATOR',
                needsRequery,
                aggregate(row) {
                    return {
                        S: row.S,
                        C: row.C,
                        perModality: row.modalities.map((m) => ({ w: m.w, contribution: m.contribution })),
                    };
                },
            });
            store = useSimilarityWorkspaceStore(undefined, app);
        },
    });

    await flushPromises(); await store.setParameter('weight.entity', 1);
    expect(needsRequery).toHaveBeenCalledTimes(1); expect(api.search).toHaveBeenCalledTimes(1);
    wrapper.unmount();
});

it('G1.4 feature disclosure expands and collapses without changing feature state', async () => {
    const fixture = cases[0];
    const { wrapper } = mountComponent(DSimilarityIndexStrip, {
        descriptor: fixture.descriptor,
        features: fixture.view.queryFeatures,
        states: {},
    });
    const flow = wrapper.get('.feature-flow');

    Object.defineProperty(flow.element, 'scrollHeight', { configurable: true, value: 120 });
    await wrapper.setProps({ features: [...fixture.view.queryFeatures] });
    await flushPromises();

    const toggle = wrapper.get('button[aria-expanded]:not([aria-haspopup])');

    expect(toggle.text()).toBe(`alle Merkmale (${fixture.view.queryFeatures.length})`);
    expect(toggle.attributes('aria-expanded')).toBe('false');
    expect(flow.classes()).toContain('collapsed');
    await toggle.trigger('click');
    expect(toggle.text()).toBe('weniger Merkmale');
    expect(toggle.attributes('aria-expanded')).toBe('true');
    expect(flow.classes()).not.toContain('collapsed');
    expect(wrapper.findAll('button[aria-label]')).toHaveLength(fixture.view.queryFeatures.length);
    await toggle.trigger('click');
    expect(flow.classes()).toContain('collapsed');
    expect(wrapper.emitted('update:state')).toBeUndefined();
    wrapper.unmount();
});

it('loading configuration and recalculating results have distinct status texts', async () => {
    const { wrapper } = mountComponent(DSimilarityStatusBar, { warnings: [], status: 'loading' });

    expect(wrapper.get('[role="status"]').text()).toBe('Ähnliche Patienten werden gesucht …');
    await wrapper.setProps({ status: 'requerying' });
    expect(wrapper.get('[role="status"]').text()).toBe('Ergebnis wird aktualisiert …');
    wrapper.unmount();
});

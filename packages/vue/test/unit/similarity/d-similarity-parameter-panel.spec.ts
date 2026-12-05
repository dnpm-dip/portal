import { enableAutoUnmount, flushPromises } from '@vue/test-utils';
/* eslint-disable vue/one-component-per-file */

import {
    afterEach,
    describe,
    expect,
    it,
    vi,
} from 'vitest';

import {
    defineComponent,
    h,
} from 'vue';

import {
    injectSimilarityRegistry,
} from '../../../src/components/core/similarity';

import { mountComponent } from '../../../src/testing';

import {
    cases,
} from './helpers';

import DSimilarityControlBoolean from '../../../src/components/core/similarity/DSimilarityControlBoolean.vue';

import DSimilarityControlEnum from '../../../src/components/core/similarity/DSimilarityControlEnum.vue';

import DSimilarityControlNumber from '../../../src/components/core/similarity/DSimilarityControlNumber.vue';

import DSimilarityControlReadOnly from '../../../src/components/core/similarity/DSimilarityControlReadOnly.vue';

import DSimilarityEqualizerColumn from '../../../src/components/core/similarity/DSimilarityEqualizerColumn.vue';

import DSimilarityParameterPanel from '../../../src/components/core/similarity/DSimilarityParameterPanel.vue';

import { similarityIcon } from '../../../src/components/core/similarity/icons';

afterEach(async () => {
    await flushPromises();
    vi.useRealTimers();
    vi.restoreAllMocks();
    document.body.replaceChildren();
});
enableAutoUnmount(afterEach);

describe('DSimilarityParameterPanel', () => {
    describe.each(cases)('DSimilarityParameterPanel', (fixture) => {
        const {
            descriptor,
            view,

            config,
        } = fixture;

        it('should follow descriptor weight options and emit each keyboard change once', async () => {
            const { wrapper } = mountComponent(DSimilarityParameterPanel, {
                descriptor,
                parameters: view.request.parameters,
                filters: config.filters,
            });

            await flushPromises();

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
        it('should place controls by modality and handle hidden and unknown kinds', async () => {
            const { wrapper } = mountComponent(DSimilarityParameterPanel, {
                descriptor,
                parameters: view.request.parameters,
                filters: config.filters,
            });

            await flushPromises();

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
    });
});

describe('DSimilarityParameterPanel', () => {
    it('should use registered controls and preserve disabled values', async () => {
        const fixture = cases[3];
        const descriptor = structuredClone(fixture.descriptor);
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

        await flushPromises();

        expect(wrapper.findComponent(control).props('disabled')).toBe(true);
        expect(wrapper.findComponent(control).props('value')).toEqual(fixture.view.request.parameters[spec.id]);
        expect(wrapper.emitted('update:parameter')).toBeUndefined();
        wrapper.unmount();
    });
    it('should give consecutive mounts independent registries and control registrations', async () => {
        let first!: ReturnType<typeof injectSimilarityRegistry>;
        const custom = defineComponent({ render: () => h('p', 'Eigene Kontrolle') });
        const props = { descriptor: cases[3].descriptor, parameters: cases[3].view.request.parameters };
        const a = mountComponent(DSimilarityParameterPanel, props, {}, {
            onApp(app) {
                first = injectSimilarityRegistry(app);
                first.controls.register('SLIDER_2D', custom);
            },
        });

        await flushPromises();

        expect(a.wrapper.findComponent(custom).exists()).toBe(true);
        expect(() => first.controls.register('SLIDER_2D', custom)).toThrow();
        a.wrapper.unmount();

        const b = mountComponent(DSimilarityParameterPanel, props, {}, {
            onApp(app) {
                const second = injectSimilarityRegistry(app);

                expect(second).not.toBe(first);
                expect(second.controls.get('SLIDER_2D')).toBe(DSimilarityControlReadOnly);
            },
        });

        await flushPromises();

        expect(b.wrapper.findComponent(custom).exists()).toBe(false);
        b.wrapper.unmount();
        expect(similarityIcon('zz-unknown')).toBe('fa6-solid:circle');
    });
});

describe('DSimilarityParameterPanel', () => {
    const sample = cases[0];

    it('should omit empty parameter disclosures from the diagnosis tower', async () => {
        const fixture = cases.find((c) => c.name === 'RD')!;
        const { wrapper } = mountComponent(DSimilarityParameterPanel, {
            descriptor: fixture.descriptor,
            parameters: fixture.view.request.parameters,
        });

        await flushPromises();

        const diagnosis = wrapper.findAll('.equalizer-modality').find((column) => column.get('h2').text().includes('Diagnose'))!;

        expect(fixture.descriptor.id).toBe('dip-rd-v0');
        expect(diagnosis.find('[role="slider"]').exists()).toBe(true);
        expect(diagnosis.find('details').exists()).toBe(false);
        expect(wrapper.findAll('details').length).toBeGreaterThan(0);
        wrapper.unmount();
    });
    it('should omit a repeated weight label while retaining the slider name and distinct labels', async () => {
        const descriptor = structuredClone(sample.descriptor);
        const spec = descriptor.parameters.find((p) => p.kind === 'WEIGHT_STEP')!;
        const modality = descriptor.modalities.find((m) => m.id === spec.modality)!;

        spec.label = modality.label;

        const { wrapper } = mountComponent(DSimilarityParameterPanel, { descriptor, parameters: sample.view.request.parameters });

        await flushPromises();

        const column = wrapper.findAllComponents(DSimilarityEqualizerColumn).find((c) => c.props('spec').id === spec.id)!;

        expect(column.get('[role=slider]').attributes('aria-label')).toBe(modality.label);
        expect(column.findAll('span').filter((el) => el.text() === modality.label)).toHaveLength(0);
        spec.label = 'Eigenständige Gewichtsbeschriftung';
        await wrapper.setProps({ descriptor: structuredClone(descriptor) });
        expect(column.text()).toContain(spec.label);
        wrapper.unmount();
    });
    it.each(cases)('should place missing-data hints below all towers for $name', async (fixture) => {
        const queryAssessable = Object.fromEntries(fixture.descriptor.modalities.map((m) => [m.id, false]));
        const { wrapper } = mountComponent(DSimilarityParameterPanel, {
            descriptor: fixture.descriptor,
            parameters: fixture.view.request.parameters,
            queryAssessable,
        });

        await flushPromises();

        const grid = wrapper.get('.equalizer-grid');
        const notes = wrapper.findAll('.query-hint');

        expect(notes.map((note) => note.text())).toEqual(fixture.descriptor.modalities.map((m) => `${m.label}: keine vergleichbaren Angaben beim Indexpatienten`));

        for (const note of notes) {
            expect(note.element.closest('.equalizer-modality, .equalizer-grid')).toBeNull();
            expect(grid.element.compareDocumentPosition(note.element) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
            expect(note.element.parentElement).toBe(grid.element.parentElement);
        }

        wrapper.unmount();
    });
    it('should keep common tower rows intact when showing a diagnosis hint', async () => {
        const fixture = cases.find((c) => c.name === 'RD')!;
        const { wrapper } = mountComponent(DSimilarityParameterPanel, {
            descriptor: fixture.descriptor,
            parameters: fixture.view.request.parameters,
            queryAssessable: { ...fixture.view.queryAssessable, diagnosis: false },
        });

        await flushPromises();

        const columns = wrapper.findAll('.equalizer-modality');

        expect(wrapper.get('.query-hint').text()).toBe('Diagnose: keine vergleichbaren Angaben beim Indexpatienten');
        expect(columns).toHaveLength(4);

        for (const column of columns) {
            expect(column.find('.query-hint').exists()).toBe(false);
            expect(column.findAll('[role="slider"]')).toHaveLength(1);
            expect(column.element.children.length).toBe(columns[0].element.children.length);
        }

        wrapper.unmount();
    });
});

describe('DSimilarityParameterPanel', () => {
    const fixture = cases[0];

    it('should clamp the last positive tower on ArrowDown, Home and segment selection', async () => {
        const weights = fixture.descriptor.parameters.filter((p) => p.kind === 'WEIGHT_STEP');
        const parameters = { ...fixture.view.request.parameters, ...Object.fromEntries(weights.map((p, i) => [p.id, i ? 0 : 1])) };
        const { wrapper } = mountComponent(DSimilarityParameterPanel, { descriptor: fixture.descriptor, parameters });

        await flushPromises();

        const column = wrapper.findAllComponents(DSimilarityEqualizerColumn).find((c) => c.props('spec').id === weights[0].id)!;

        expect(column.props('minimum')).toBe(1);
        await column.get('[role=slider]').trigger('keydown', { key: 'ArrowDown' });
        await column.get('[role=slider]').trigger('keydown', { key: 'Home' });
        await column.findAll('[data-segment]')[0].trigger('click');
        expect(wrapper.emitted('update:parameter')).toBeUndefined();
        wrapper.unmount();
    });
    it('should leave constraint announcements to the store message', async () => {
        const rd = cases[1];
        const parameters = {
            ...rd.view.request.parameters,
            ...Object.fromEntries(rd.config.filterConstraints[0].parameters.map((id) => [id, false])),
        };
        const { wrapper } = mountComponent(DSimilarityParameterPanel, {
            descriptor: rd.descriptor,
            parameters,
            filters: rd.config.filters,
            filterConstraints: rd.config.filterConstraints,
        });

        await flushPromises();

        expect(wrapper.find('[role=alert]').exists()).toBe(false);
        wrapper.unmount();
    });
});

describe('DSimilarityParameterPanel', () => {
    it('should group filters and rules and show descriptions, shares and empty-query hints', async () => {
        const fixture = cases[1];
        const descriptor = structuredClone(fixture.descriptor);
        const advanced = descriptor.parameters.find((p) => p.visibility === 'ADVANCED')!;

        advanced.description = 'Sichtbare erweiterte Hilfe';
        descriptor.parameters.push({
            ...advanced,
            id: 'list-help',
            kind: 'STRING_LIST',
            default: [],
            description: 'Sichtbare Listenhilfe',
        });

        const filters = structuredClone(fixture.config.filters);

        filters[0].visibility = 'ADVANCED';

        const { wrapper } = mountComponent(DSimilarityParameterPanel, {
            descriptor,
            filters,
            parameters: { ...fixture.view.request.parameters, 'list-help': [] },
            preset: fixture.view.request.parameters,
            queryAssessable: { [descriptor.modalities[0].id]: false },
        });

        await flushPromises();

        expect(wrapper.findAll('summary').some((s) => s.text() === 'Fallauswahl' && s.element.parentElement?.hasAttribute('open'))).toBe(true);

        for (const filter of fixture.config.filters) {
            if (filter.description) {
                expect(wrapper.findAll('p').some((p) => p.text() === filter.description)).toBe(true);
            }
        }

        expect(wrapper.findAllComponents(DSimilarityControlBoolean).filter((control) => control.props('spec').id === filters[0].id)).toHaveLength(1);
        expect(wrapper.text()).toContain(advanced.description);
        expect(wrapper.text()).toContain('Sichtbare Listenhilfe');
        expect(wrapper.text()).toContain('Gewichtung');
        expect(wrapper.text()).toContain('bestimmt die Reihenfolge der Liste');
        expect(wrapper.text()).toContain('Klicken oder Pfeiltasten : Gewicht ändern');
        expect(wrapper.text()).toContain('%');
        expect(wrapper.findAll('summary').filter((s) => s.text() === 'Vergleichsregeln: wie Vorgabe')).toHaveLength(1);
        expect(wrapper.text()).toContain('Erweitert');
        expect(wrapper.text()).toContain('Diagnose: keine vergleichbaren Angaben beim Indexpatienten');
        wrapper.unmount();
    });
});

import { config, enableAutoUnmount, flushPromises } from '@vue/test-utils';
import type { Comparison } from '../../../src/stores/similarity-workspace/types';
/* eslint-disable vue/one-component-per-file */
import DSimilarityCompare from '../../../src/components/core/similarity/DSimilarityCompare.vue';

import {
    afterEach,
    describe,
    expect,
    it,
    vi,
} from 'vitest';

import {
    type PropType,
    defineComponent,
    h,
} from 'vue';

import {
    type Row,
} from '@dnpm-dip/http-kit';

import {
    injectSimilarityRegistry,
} from '../../../src/components/core/similarity';

import { mountComponent } from '../../../src/testing';

import {
    cases,
    comparisonFor,
} from './helpers';

afterEach(async () => {
    await flushPromises();
    vi.useRealTimers();
    vi.restoreAllMocks();
    document.body.replaceChildren();
});
enableAutoUnmount(afterEach);

describe('DSimilarityCompare', () => {
    const stale = 'Die Daten haben sich seit der Suche geändert. Bitte neu suchen.';

    it('should focus the portalled dialog and hide the background until it closes', async () => {
        const fixture = cases[0];
        const trigger = document.createElement('button');

        trigger.textContent = 'Vergleichen';
        document.body.append(trigger);
        trigger.focus();

        const { stubs } = config.global;

        config.global.stubs = { ...stubs, VCModalContent: false };

        try {
            const { wrapper } = mountComponent(DSimilarityCompare, {
                descriptor: fixture.descriptor,
                patient: fixture.view.patient,
                comparison: comparisonFor(fixture),
            });

            await flushPromises();

            const dialog = document.body.querySelector<HTMLElement>('[role="dialog"]')!;

            expect(dialog.getAttribute('aria-label')).toBe('Patientenvergleich');
            expect(dialog.contains(document.activeElement)).toBe(true);
            expect(trigger.getAttribute('aria-hidden')).toBe('true');
            dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
            await flushPromises();
            expect(wrapper.emitted('close')).toHaveLength(1);
            wrapper.unmount();
            await flushPromises();
            expect(document.body.querySelector('[role="dialog"]')).toBeNull();
            expect(trigger.hasAttribute('aria-hidden')).toBe(false);
        } finally {
            config.global.stubs = stubs;
        }
    });

    describe.each(cases)('DSimilarityCompare', (fixture) => {
        it.each(['loading', 'ready', 'stale', 'error'] as const)('should emit close on Escape while %s', async (status) => {
            const list = document.createElement('section');

            list.setAttribute('aria-label', 'Ähnliche Patienten');
            list.tabIndex = -1;

            const trigger = document.createElement('button');

            document.body.append(list, trigger);
            trigger.focus();

            const { wrapper } = mountComponent(DSimilarityCompare, {
                descriptor: fixture.descriptor,
                patient: fixture.view.patient,
                comparison: {
                    ...comparisonFor(fixture),
                    status,
                    message: status === 'stale' ? stale : '',
                },
            });

            await flushPromises();

            const root = wrapper.element;

            document.body.append(root.parentElement ?? root);
            trigger.remove();

            if (wrapper.element.parentElement !== document.body) {
                document.body.append(wrapper.element.parentElement ?? wrapper.element);
            }

            await wrapper.get('[role=dialog]').trigger('keydown', { key: 'Escape' });
            expect(wrapper.emitted('close')).toHaveLength(1);
            wrapper.unmount();

            list.remove();
            root.remove();
        });
        it('should pass the explained row to a registered renderer', async () => {
            const explained = fixture.explained.row;
            const renderer = defineComponent({ props: { row: { type: Object as PropType<Row>, required: true } }, setup: (props) => () => h('p', props.row.patientId) });
            const { wrapper } = mountComponent(DSimilarityCompare, {
                descriptor: fixture.descriptor,
                patient: fixture.view.patient,
                comparison: comparisonFor(fixture),
            }, {}, {
                onApp(app) {
                    injectSimilarityRegistry(app).renderers.register({
                        metricId: fixture.descriptor.id,
                        version: '*',
                        modality: '*',
                    }, renderer);
                },
            });

            await flushPromises();

            expect(wrapper.findComponent(renderer).props('row')).toEqual(explained);
            wrapper.unmount();
        });
    });
});

describe('DSimilarityCompare', () => {
    const emptyExplanation = {
        matches: [],
        facts: [],
        notes: [],
        extra: null,
    };

    describe.each(cases)('DSimilarityCompare', (fixture) => {
        const {
            descriptor,
            view,

        } = fixture;

        it('should order explanation sections and close on Escape', async () => {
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

            document.body.append(focus);
            focus.focus();

            const { wrapper } = mountComponent(DSimilarityCompare, {
                descriptor,
                comparison: comparisonFor(fixture, row),
                patient: view.patient,
            });

            await flushPromises();

            expect(wrapper.findAll('h3')[0].text()).toBe('Einstufung');
            expect(wrapper.text()).toContain('Widerspruch: Gesamthinweis');
            expect(wrapper.findAll('h3').slice(3).map((w) => w.text())).toEqual([...descriptor.modalities].reverse().map((m) => m.label));
            row.modalities.forEach((m) => {
                m.order = 1;
            });
            await wrapper.setProps({ comparison: comparisonFor(fixture, structuredClone(row)) });
            expect(wrapper.findAll('h3').slice(3).map((w) => w.text())).toEqual(descriptor.modalities.map((m) => m.label));

            if (wrapper.element.parentElement !== document.body) {
                document.body.append(wrapper.element.parentElement ?? wrapper.element);
            }

            await wrapper.get('[role=dialog]').trigger('keydown', { key: 'Escape' });
            expect(wrapper.emitted('close')).toHaveLength(1);
            wrapper.unmount();
            focus.remove();
        });
    });
});

describe('DSimilarityCompare', () => {
    const fixture = cases[0];

    it('should ensure a custom renderer leaves the other modality generic in the same dialog', async () => {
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

        await flushPromises();

        expect(wrapper.text()).toContain('Spezialansicht');
        expect(wrapper.text()).not.toContain('Erste generisch');
        expect(wrapper.text()).toContain('Zweite generisch');
        wrapper.unmount();
    });
});

describe('DSimilarityCompare', () => {
    it('should show candidate classification before patient summaries after loading', async () => {
        const fixture = cases.find((c) => c.name === 'unseen-empty')!;
        const ready = comparisonFor(fixture);
        const { wrapper } = mountComponent(DSimilarityCompare, {
            descriptor: fixture.descriptor,
            comparison: {
                ...ready,
                status: 'loading',
                explained: null,
            },
            patient: fixture.view.patient,
        });

        await flushPromises();

        expect(wrapper.text()).toContain('Vergleich wird geladen …');
        await wrapper.setProps({ comparison: ready });
        expect(wrapper.findAll('h3')[0].text()).toBe('Einstufung');
        expect(wrapper.text()).toContain(`Rang ${ready.row.rank} · Rangwert`);
        wrapper.unmount();
    });
});

describe.each(cases)('DSimilarityCompare', (fixture) => {
    const stale = 'Die Daten haben sich seit der Suche geändert. Bitte neu suchen.';

    it('should show summaries immediately and keep one live region outside the busy area', async () => {
        vi.useFakeTimers();

        const comparison = comparisonFor(fixture);
        const host = defineComponent({
            props: { comparison: { type: Object as PropType<Comparison>, required: true } },
            setup: (props) => () => h(DSimilarityCompare, {
                descriptor: fixture.descriptor,
                patient: fixture.view.patient,
                comparison: props.comparison,
            }, { patient: () => h('p', 'Index summary'), summary: () => h('p', 'Candidate summary') }),
        });
        const { wrapper } = mountComponent(host, {
            comparison: {
                ...comparison,
                status: 'loading',
                explained: null,
            },
        });

        await flushPromises();

        const live = wrapper.get('[role=status]');

        expect(live.text()).toBe('');
        expect(wrapper.text()).toContain('Index summary');
        expect(wrapper.text()).toContain('Candidate summary');
        expect(wrapper.get('[aria-busy]').attributes('aria-busy')).toBe('true');
        expect(live.element.closest('[aria-busy]')).toBeNull();
        expect(wrapper.get('[aria-busy] [aria-hidden=true]').text()).toBe('Vergleich wird geladen …');
        expect(wrapper.findAll('[role=status]')).toHaveLength(1);
        await flushPromises();
        await vi.advanceTimersByTimeAsync(99);
        expect(live.text()).toBe('');
        await vi.advanceTimersByTimeAsync(1);
        expect(live.text()).toBe('Vergleich wird geladen …');
        await wrapper.setProps({ comparison });
        await flushPromises();
        expect(wrapper.get('[role=status]').element).toBe(live.element);
        expect(live.text()).toBe('Vergleich geladen');
        expect(wrapper.get('[aria-busy]').attributes('aria-busy')).toBe('false');

        for (const [status, message] of [['error', 'Der Vergleich konnte nicht geladen werden.'], ['stale', stale]] as const) {
            await wrapper.setProps({
                comparison: {
                    ...comparison,
                    status,
                    message,
                    explained: null,
                },
            });
            await flushPromises();
            expect(wrapper.findAll('[role=status]')).toHaveLength(1);
            expect(wrapper.get('[role=status]').element).toBe(live.element);
            expect(live.text()).toBe(message);
        }

        wrapper.unmount();
    });
});

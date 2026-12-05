/* eslint-disable vue/one-component-per-file */
import {
    afterEach,
    describe,
    expect,
    it,
    vi,
} from 'vitest';
import { enableAutoUnmount, flushPromises } from '@vue/test-utils';
import type { PropType } from 'vue';
import { defineComponent, h } from 'vue';
import type { ExplanationResult, Row } from '@dnpm-dip/http-kit';
import { SimilarityAPI } from '@dnpm-dip/http-kit';
import * as httpKit from '@dnpm-dip/http-kit';
import { rerank, weightedSumAggregator } from '@dnpm-dip/kit';
import {
    DSimilarityCompare,
    DSimilarityResultRow,
    DSimilarityWorkspace,
    injectSimilarityRegistry,
} from '../../../src/components/similarity';
import type { Comparison } from '../../../src/stores/similarity-workspace/types';
import { useSimilarityWorkspaceStore } from '../../../src/stores/similarity-workspace';
import { mountComponent } from '../../../src/testing';
import {
    apiFor,
    cases,
    comparisonFor,
    fixtureClient,
} from './helpers';

const stale = 'Die Daten haben sich seit der Suche geändert. Bitte neu suchen.';

enableAutoUnmount(afterEach);
afterEach(() => {
    document.body.replaceChildren();
    vi.useRealTimers();
});

describe.each(cases)('G1.7/G1.16 comparison dialog $name', (fixture) => {
    it('shows summaries immediately and keeps one live region outside the busy area through all states', async () => {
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
    it.each(['loading', 'ready', 'stale', 'error'] as const)('Escape closes %s and focuses the result list when the trigger is gone', async (status) => {
        const list = document.createElement('section');

        list.setAttribute('aria-label', 'Ähnliche Patienten');
        list.tabIndex = -1;

        const trigger = document.createElement('button');

        document.body.append(list, trigger); trigger.focus();

        const { wrapper } = mountComponent(DSimilarityCompare, {
            descriptor: fixture.descriptor,
            patient: fixture.view.patient,
            comparison: {
                ...comparisonFor(fixture),
                status,
                message: status === 'stale' ? stale : '',
            },
        });
        const root = wrapper.element;

        document.body.append(root);
        trigger.remove();
        await wrapper.get('[role=dialog]').trigger('keydown', { key: 'Escape' });
        expect(wrapper.emitted('close')).toHaveLength(1);
        wrapper.unmount();
        expect(document.activeElement).toBe(list);
        list.remove(); root.remove();
    });
    it('passes the explained row to a registered renderer', () => {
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

        expect(wrapper.findComponent(renderer).props('row')).toEqual(explained);
        wrapper.unmount();
    });
    it('falls back to main when the trigger, list and heading are gone', () => {
        const main = document.createElement('main');
        const trigger = document.createElement('button');

        document.body.append(main, trigger); trigger.focus();

        const { wrapper } = mountComponent(DSimilarityCompare, {
            descriptor: fixture.descriptor,
            patient: fixture.view.patient,
            comparison: comparisonFor(fixture),
        });

        document.body.append(wrapper.element);
        trigger.remove(); wrapper.unmount();
        expect(document.activeElement).toBe(main);
    });
    it('shows the clicked row summary and error dialog when request parsing throws', async () => {
        const { api } = apiFor(fixture);
        const { wrapper } = mountComponent(DSimilarityWorkspace, {
            api,
            useCase: fixture.config.useCase,
            patientId: fixture.view.patientId,
        });

        await flushPromises();

        const parser = vi.spyOn(httpKit, 'parseExplanationRequest').mockImplementation(() => {
            throw new Error('Invalid request');
        });

        try {
            await wrapper.findAll('button').find((b) => b.text() === 'Vergleichen')!.trigger('click');
            await flushPromises();

            const dialog = wrapper.getComponent(DSimilarityCompare);

            expect(dialog.props('comparison').row).toEqual(fixture.result.results[0]);
            expect(dialog.get('[role=dialog]').text()).toContain('Der Vergleich konnte nicht geladen werden.');
            expect(dialog.text()).toContain('Erneut versuchen');
            expect(api.explain).not.toHaveBeenCalled();
        } finally {
            parser.mockRestore();
        }
    });
    it('retry keeps focus in the dialog and Escape closes after its button disappears', async () => {
        const { api } = apiFor(fixture);

        api.explain.mockRejectedValueOnce({ status: 500 });

        const held = Promise.withResolvers<ExplanationResult>();

        api.explain.mockReturnValueOnce(held.promise);

        const { wrapper } = mountComponent(DSimilarityWorkspace, {
            api,
            useCase: fixture.config.useCase,
            patientId: fixture.view.patientId,
        });
        const root = wrapper.element;

        document.body.append(root);
        await flushPromises();

        const trigger = wrapper.findAll('button').find((b) => b.text() === 'Vergleichen')!;

        (trigger.element as HTMLElement).focus();
        await trigger.trigger('click'); await flushPromises();

        const retry = wrapper.findAll('button').find((b) => b.text() === 'Erneut versuchen')!;

        (retry.element as HTMLElement).focus();
        await retry.trigger('click'); await flushPromises();
        expect(document.activeElement).toBe(wrapper.get('[role=dialog]').element);
        expect(wrapper.get('[aria-busy]').attributes('aria-busy')).toBe('true');
        await wrapper.get('[role=dialog]').trigger('keydown', { key: 'Escape' });
        expect(wrapper.find('[role=dialog]').exists()).toBe(false);
        expect(document.activeElement).toBe(trigger.element);
        held.resolve(fixture.explained); await flushPromises();
        expect(wrapper.find('[role=dialog]').exists()).toBe(false);
        wrapper.unmount(); root.remove();
    });
    it('P2-8 Neu suchen sends one search, closes and focuses the result list', async () => {
        const { api } = apiFor(fixture);

        api.explain.mockRejectedValueOnce({ status: 404 });

        const { wrapper } = mountComponent(DSimilarityWorkspace, {
            api,
            useCase: fixture.config.useCase,
            patientId: fixture.view.patientId,
        });
        const root = wrapper.element;

        document.body.append(root);
        await flushPromises();
        await wrapper.findAll('button').find((b) => b.text() === 'Vergleichen')!.trigger('click');
        await flushPromises();
        expect(wrapper.get('[role=dialog]').text()).toContain(stale);
        await wrapper.findAll('button').find((b) => b.text() === 'Neu suchen')!.trigger('click');
        await flushPromises();
        expect(api.search).toHaveBeenCalledTimes(2);
        expect(wrapper.find('[role=dialog]').exists()).toBe(false);
        expect(document.activeElement).toBe(wrapper.get('section[aria-label="Ähnliche Patienten"]').element);
        wrapper.unmount(); root.remove();
    });
    it('closes on changed props and unmount and ignores their late responses', async () => {
        const { api } = apiFor(fixture);
        const held = Promise.withResolvers<ExplanationResult>();

        api.explain.mockReturnValue(held.promise);

        let store!: ReturnType<typeof useSimilarityWorkspaceStore>;
        const { wrapper } = mountComponent(DSimilarityWorkspace, {
            api,
            useCase: fixture.config.useCase,
            patientId: fixture.view.patientId,
        }, {}, {
            onApp(app) {
                store = app.runWithContext(() => useSimilarityWorkspaceStore());
            },
        });

        await flushPromises();
        await wrapper.findAll('button').find((b) => b.text() === 'Vergleichen')!.trigger('click');
        expect(store.comparison?.status).toBe('loading');
        await wrapper.setProps({ patientId: 'another-patient' }); await flushPromises();
        expect(store.comparison).toBeNull();
        await wrapper.findAll('button').find((b) => b.text() === 'Vergleichen')!.trigger('click');
        expect(store.comparison?.status).toBe('loading');
        wrapper.unmount();
        expect(store.comparison).toBeNull();
        held.resolve(fixture.explained); await flushPromises();
        expect(store.comparison).toBeNull();
    });
    it('focuses the workspace heading during patient navigation with a held index request', async () => {
        const { api } = apiFor(fixture);
        const { wrapper } = mountComponent(DSimilarityWorkspace, {
            api,
            useCase: fixture.config.useCase,
            patientId: fixture.view.patientId,
        });

        document.body.append(wrapper.element);
        await flushPromises();

        const trigger = wrapper.findAll('button').find((b) => b.text() === 'Vergleichen')!;

        (trigger.element as HTMLElement).focus();
        await trigger.trigger('click'); await flushPromises();

        const held = Promise.withResolvers<typeof fixture.view>();

        api.getIndexPatient.mockReturnValueOnce(held.promise);
        await wrapper.setProps({ patientId: 'another-patient' }); await flushPromises();
        expect(wrapper.find('[role=dialog]').exists()).toBe(false);
        expect(wrapper.find('section[aria-label="Ähnliche Patienten"]').exists()).toBe(false);
        expect(document.activeElement).toBe(wrapper.get('h1[tabindex="-1"]').element);
        held.resolve(fixture.view); await flushPromises();
    });
});

it.each(cases.slice(0, 2))('G1.17 fake client explanation route $name returns the explanation fixture', async (fixture) => {
    const client = fixtureClient();
    const api = new SimilarityAPI({ client, useCase: fixture.config.useCase.toLowerCase() });
    const response = await api.explain(comparisonFor(fixture).request);

    expect(response).toEqual(fixture.explained);
    expect(client.requests).toHaveLength(1);
    expect(client.requests[0].url).toContain(`/${fixture.config.useCase.toLowerCase()}/similarity/explanations`);
});

it('renders a pool entrant with chips, summary and bars after a real weight raise', async () => {
    const fixture = cases.find((c) => c.result.pool && c.descriptor.aggregation.kind === 'WEIGHTED_SUM')!;
    const {
        api,
        cfg,
        result,
    } = apiFor(fixture);
    const descriptor = cfg.metrics.find((m) => m.id === result.metric)!;
    const weight = descriptor.parameters.find((p) => p.kind === 'WEIGHT_STEP' && Number(result.request.parameters[p.id]) > 0 &&
        p.options!.some((o) => Number(o.value) > Number(result.request.parameters[p.id])))!;
    const raised = weight.options!.find((o) => Number(o.value) > Number(result.request.parameters[weight.id]))!.value;
    const entrant = structuredClone(result.pool!.entries[0]);
    const incumbent = structuredClone(entrant);

    entrant.patientId = 'pool-entrant';
    incumbent.patientId = 'incumbent';

    // The incumbent leads at baseline; raising this modality reverses their scores.
    const baseline = weightedSumAggregator.aggregate(entrant, result.request, descriptor);
    const nextProfile = { ...result.request, parameters: { ...result.request.parameters, [weight.id]: raised } };
    const next = weightedSumAggregator.aggregate(entrant, nextProfile, descriptor);
    const modalityIndex = descriptor.modalities.findIndex((m) => m.id === weight.modality);
    const before = baseline.perModality[modalityIndex].w!;
    const after = next.perModality[modalityIndex].w!;
    const total = baseline.perModality.reduce((sum, m) => sum + m.w!, 0);
    const otherScore = (before + after) / 2 / (total - before);

    for (const row of [entrant, incumbent]) {
        row.label = descriptor.labels.reduce((a, b) => a.rank > b.rank ? a : b).id;
        row.modalities.forEach((m) => {
            m.assessable = true;

            const isRaised = m.modality === weight.modality;

            m.s = row === entrant ? Number(isRaised) : Number(!isRaised) * otherScore;
            m.g = m.s;
        });
    }

    entrant.rowItems = {
        matches: [],
        facts: [],
        notes: [{ text: 'Pool entrant chip', tone: 'INFO' }],
    };
    result.request.limit = 1;
    cfg.limits.defaultLimit = 1;
    result.pool!.entries = [incumbent, entrant];
    result.pool!.outsideByLabel = Object.fromEntries(descriptor.labels.map((l) => [l.id, 0]));
    result.results = rerank(result.pool!, result.request, descriptor, weightedSumAggregator);
    expect(result.results.map((r) => r.patientId)).toEqual([incumbent.patientId]);

    let store!: ReturnType<typeof useSimilarityWorkspaceStore>;
    const host = defineComponent({
        setup: () => () => h(DSimilarityWorkspace, {
            api,
            useCase: cfg.useCase,
            patientId: fixture.view.patientId,
        }, { summary: ({ row }: { row: Row }) => h('p', JSON.stringify(row.summary)) }),
    });
    const { wrapper } = mountComponent(host, {}, {}, {
        onApp(app) {
            store = app.runWithContext(() => useSimilarityWorkspaceStore());
        },
    });

    await flushPromises();
    expect(wrapper.findAllComponents(DSimilarityResultRow).some((r) => r.props('row').patientId === entrant.patientId)).toBe(false);
    await store.setParameter(weight.id, raised); await flushPromises();
    expect(api.search).toHaveBeenCalledTimes(1);

    const row = wrapper.findAllComponents(DSimilarityResultRow).find((r) => r.props('row').patientId === entrant.patientId)!;

    expect(row).toBeDefined();
    expect(row.text()).toContain('Pool entrant chip');
    expect(row.text()).toContain(JSON.stringify(entrant.summary));
    expect(row.findAll('[data-score-bar]')).toHaveLength(row.props('row').modalities.filter((m) => m.assessable && m.s !== null).length);
    expect(row.findAll('[role=img]')).toHaveLength(0);
});

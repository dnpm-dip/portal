/* eslint-disable vue/one-component-per-file */
import { describe, expect, it } from 'vitest';
import { flushPromises } from '@vue/test-utils';
import type { PropType } from 'vue';
import { defineComponent, h } from 'vue';
import type { ExplanationResult, Row } from '@dnpm-dip/http-kit';
import { SimilarityAPI } from '@dnpm-dip/http-kit';
import { DSimilarityCompare, DSimilarityWorkspace, injectSimilarityRegistry } from '../../../src/components/similarity';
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

describe.each(cases)('G1.7/G1.16 comparison dialog $name', (fixture) => {
    it('shows summaries immediately and keeps one live region outside the busy area through all states', async () => {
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
        await flushPromises();
        expect(live.text()).toBe('Vergleich wird geladen …');
        await wrapper.setProps({ comparison });
        await flushPromises();
        expect(wrapper.get('[role=status]').element).toBe(live.element);
        expect(live.text()).toBe('Vergleich geladen');
        expect(wrapper.get('[aria-busy]').attributes('aria-busy')).toBe('false');

        for (const [status, message] of [['error', 'Laden des Vergleichs fehlgeschlagen (HTTP 500).'], ['stale', stale]] as const) {
            await wrapper.setProps({
                comparison: {
                    ...comparison,
                    status,
                    message,
                    explained: null,
                },
            });
            await flushPromises();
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
    it('Neu suchen sends one search, closes and focuses the result list', async () => {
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
});

it.each(cases.slice(0, 2))('G1.17 fake client explanation route $name returns the explanation fixture', async (fixture) => {
    const client = fixtureClient();
    const api = new SimilarityAPI({ client, useCase: fixture.config.useCase.toLowerCase() });
    const response = await api.explain(comparisonFor(fixture).request);

    expect(response).toEqual(fixture.explained);
    expect(client.requests).toHaveLength(1);
    expect(client.requests[0].url).toContain(`/${fixture.config.useCase.toLowerCase()}/similarity/explanations`);
});

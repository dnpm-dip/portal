import { enableAutoUnmount, flushPromises } from '@vue/test-utils';
import {
    afterEach,
    describe,
    expect,
    it,
} from 'vitest';
import {
    QueryEventBusEventName,
    injectQueryEventBus,
    useQueryFilterStore,
} from '@dnpm-dip/vue';
import { mountComponent } from '@dnpm-dip/vue/testing';
import { fakeResponse } from '@dnpm-dip/http-kit/testing';
import type { FakeHandler } from '@dnpm-dip/http-kit/testing';
import MQuerySummaryCohorts from '../../../src/runtime/components/core/query-summary/MQuerySummaryCohorts.vue';
import { MTBAPIClient, provideHTTPClient } from '../../../src/runtime/core/http-client';
import { QueryFilterURLKey } from '../../../src/runtime/constants';
import type { QuerySession, QuerySummaryCohorts } from '../../../src/runtime/domains';

enableAutoUnmount(afterEach);

const impact = {
    code: 'msk-impact-2017',
    display: 'MSK-IMPACT 2017 (Zehir et al. 2017)',
    system: 'dnpm-dip/cohort',
};
const chord = {
    code: 'msk-chord-2024',
    display: 'MSK-CHORD (Jee et al. 2024)',
    system: 'dnpm-dip/cohort',
};
const genie = { code: 'genie-bpc-2024', system: 'dnpm-dip/cohort' };

const summary : QuerySummaryCohorts = {
    patientCount: 4,
    sourceCohortDistribution: {
        total: 4,
        elements: [
            { key: chord, value: { count: 1, percent: 25 } },
            { key: impact, value: { count: 3, percent: 75 } },
        ],
    },
    cohortDistribution: {
        total: 4,
        elements: [
            { key: genie, value: { count: 1, percent: 25 } },
            { key: impact, value: { count: 3, percent: 75 } },
            { key: chord, value: { count: 4, percent: 100 } },
        ],
    },
};

const empty : QuerySummaryCohorts = {
    patientCount: 2,
    sourceCohortDistribution: { total: 2, elements: [] },
    cohortDistribution: { total: 2, elements: [] },
};

async function mountSummary(handler: FakeHandler = () => summary) {
    let store : ReturnType<typeof useQueryFilterStore>;
    let eventBus : ReturnType<typeof injectQueryEventBus>;
    const mounted = mountComponent(MQuerySummaryCohorts, { queryId: 'q-1' }, { 'GET /mtb/queries/:id/cohorts': handler }, {
        onApp: (app, client) => {
            provideHTTPClient(new MTBAPIClient(client), app);
            store = app.runWithContext(() => useQueryFilterStore());
            eventBus = injectQueryEventBus(app);
        },
    });

    await flushPromises();

    return {
        ...mounted,
        store: store!,
        eventBus: eventBus!,
    };
}

function section(wrapper: Awaited<ReturnType<typeof mountSummary>>['wrapper'], id: string) {
    return wrapper.get(`[data-cohort-section="${id}"]`);
}

describe('MQuerySummaryCohorts', () => {
    it('should load the cohort summary with the committed filters', async () => {
        const { client } = await mountSummary();

        expect(client.requests[0]?.method).toBe('GET');
        expect(client.requests[0]?.url).toContain('/mtb/queries/q-1/cohorts');
        expect(client.requests[0]?.url).not.toContain('?');
    });

    it('should render one horizontal bar per cohort, largest first, scaled to all patients', async () => {
        const { wrapper } = await mountSummary();

        const memberships = section(wrapper, 'memberships');
        const bars = memberships.findAll('[data-cohort-bar]');

        expect(memberships.text()).toContain('Kohorten-Zugehörigkeit (N = 4)');
        expect(bars.map((bar) => bar.get('span').text())).toEqual([
            'MSK-CHORD (Jee et al. 2024)',
            'MSK-IMPACT 2017 (Zehir et al. 2017)',
            'genie-bpc-2024',
        ]);
        expect(bars.map((bar) => (bar.get('[data-cohort-bar-fill]').element as HTMLElement).style.width)).toEqual(['100%', '75%', '25%']);
        expect(bars[1]!.text()).toContain('3 (75,0 %)');

        const source = section(wrapper, 'source');

        expect(source.text()).toContain('Quell-Kohorte (N = 4)');
        expect(source.findAll('[data-cohort-bar]')).toHaveLength(2);
    });

    it('should explain that percentages refer to all patients', async () => {
        const { wrapper } = await mountSummary();

        expect(wrapper.text()).toContain('Ein Patient kann mehreren Kohorten angehören; Prozentangaben beziehen sich auf alle N Patienten.');
    });

    it.each([
        ['no cohort memberships', empty],
        ['no patients', {
            patientCount: 0,
            sourceCohortDistribution: { total: 0, elements: [] },
            cohortDistribution: { total: 0, elements: [] },
        } satisfies QuerySummaryCohorts],
    ])('should show a hint instead of bars for %s', async (_label, entity) => {
        const { wrapper } = await mountSummary(() => entity);

        expect(wrapper.text()).toContain('Für die Patienten dieser Auswahl sind keine Kohorten hinterlegt.');
        expect(wrapper.findAll('[data-cohort-bar]')).toHaveLength(0);
        expect(wrapper.text()).not.toContain('Prozentangaben');
    });

    it('should filter by a clicked cohort, commit and reload with the filter', async () => {
        const {
            wrapper, 
            client, 
            store, 
        } = await mountSummary();

        await section(wrapper, 'memberships').findAll('[data-cohort-bar] button')[1]!.trigger('click');
        await flushPromises();

        expect(store.getItems(QueryFilterURLKey.COHORT_CODE)).toEqual([impact]);
        expect(store.dirty).toBe(false);
        expect(client.requests).toHaveLength(2);
        expect(decodeURIComponent(client.requests[1]?.url ?? '')).toContain('cohort[code]=msk-impact-2017|dnpm-dip/cohort');
        expect(section(wrapper, 'memberships').findAll('[data-cohort-bar] button')[1]!.attributes('aria-pressed')).toBe('true');

        await section(wrapper, 'memberships').findAll('[data-cohort-bar] button')[1]!.trigger('click');
        await flushPromises();

        expect(store.getItems(QueryFilterURLKey.COHORT_CODE)).toEqual([]);
        expect(client.requests[2]?.url).not.toContain('?');
    });

    it('should show the last committed filter when a bar is clicked while a request is pending', async () => {
        const genieOnly : QuerySummaryCohorts = {
            patientCount: 1,
            sourceCohortDistribution: { total: 1, elements: [{ key: impact, value: { count: 1, percent: 100 } }] },
            cohortDistribution: { total: 1, elements: [{ key: genie, value: { count: 1, percent: 100 } }] },
        };
        const chordOnly : QuerySummaryCohorts = {
            patientCount: 2,
            sourceCohortDistribution: { total: 2, elements: [{ key: chord, value: { count: 2, percent: 100 } }] },
            cohortDistribution: { total: 2, elements: [{ key: chord, value: { count: 2, percent: 100 } }] },
        };
        const genieRequest = Promise.withResolvers<QuerySummaryCohorts>();
        const {
            wrapper,
            client,
            store,
        } = await mountSummary((request) => {
            const url = decodeURIComponent(request.url);

            if (url.includes('cohort[code]=genie-bpc-2024')) {
                return genieRequest.promise;
            }

            return url.includes('cohort[code]=msk-chord-2024') ? chordOnly : summary;
        });

        const membershipButton = (label: string) => section(wrapper, 'memberships').findAll('[data-cohort-bar] button')
            .find((button) => button.text().includes(label))!;

        await membershipButton('genie-bpc-2024').trigger('click');
        await flushPromises();
        await membershipButton('MSK-CHORD').trigger('click');
        await flushPromises();

        genieRequest.resolve(genieOnly);
        await flushPromises();

        expect(store.getItems(QueryFilterURLKey.COHORT_CODE)).toEqual([chord]);
        expect(client.requests).toHaveLength(3);
        expect(decodeURIComponent(client.requests[2]?.url ?? '')).toContain('cohort[code]=msk-chord-2024|dnpm-dip/cohort');
        expect(section(wrapper, 'memberships').text()).toContain('Kohorten-Zugehörigkeit (N = 2)');
        expect(membershipButton('MSK-CHORD').attributes('aria-pressed')).toBe('true');
    });

    it('should filter from the membership bars only, not from the source cohort bars', async () => {
        const {
            wrapper,
            client,
            store,
        } = await mountSummary();

        const source = section(wrapper, 'source');

        expect(source.findAll('[data-cohort-bar]')).toHaveLength(2);
        expect(source.findAll('button')).toHaveLength(0);
        expect(source.findAll('[aria-pressed]')).toHaveLength(0);
        expect(source.html()).not.toContain('Klicken');

        for (const bar of source.findAll('[data-cohort-bar] *')) {
            await bar.trigger('click');
        }

        await flushPromises();

        expect(store.getItems(QueryFilterURLKey.COHORT_CODE)).toEqual([]);
        expect(client.requests).toHaveLength(1);

        // a membership filter does not mark the source bar of the same cohort as selected
        await section(wrapper, 'memberships').findAll('[data-cohort-bar] button')[0]!.trigger('click');
        await flushPromises();

        expect(store.getItems(QueryFilterURLKey.COHORT_CODE)).toEqual([chord]);
        expect(section(wrapper, 'source').findAll('.font-semibold')).toHaveLength(0);
        expect(section(wrapper, 'memberships').findAll('[data-cohort-bar] button')[0]!.attributes('title'))
            .toContain('Klicken, um nach dieser Kohorte zu filtern.');
    });

    it('should reload with the committed filters of the filter panel', async () => {
        const { client, store } = await mountSummary();

        store.setItems(QueryFilterURLKey.COHORT_CODE, [{ code: 'genie-bpc-2024' }]);
        store.commit();
        await flushPromises();

        expect(client.requests).toHaveLength(2);
        expect(decodeURIComponent(client.requests[1]?.url ?? '')).toContain('cohort[code]=genie-bpc-2024');
    });

    it('should reload when the session is updated', async () => {
        const { client, eventBus } = await mountSummary();

        const session : QuerySession = {
            id: 'q-1',
            submittedAt: '2026-01-01T00:00:00Z',
            querier: 'querier-1',
            mode: { code: 'local' },
            expiresAfter: 600,
            lastUpdate: '2026-01-01T00:00:00Z',
            peers: [],
        };

        eventBus.emit(QueryEventBusEventName.SESSION_UPDATED, session, 'mtb');
        await flushPromises();

        expect(client.requests).toHaveLength(2);
    });

    it('should offer a retry after a failed request', async () => {
        let fail = true;
        const { wrapper } = await mountSummary(() => (fail ? fakeResponse(500, { issues: [] }) : summary));

        expect(wrapper.text()).toContain('Daten konnten nicht geladen werden.');

        fail = false;
        await wrapper.findAll('button').find((button) => button.text().includes('Erneut versuchen'))!.trigger('click');
        await flushPromises();

        expect(wrapper.findAll('[data-cohort-bar]')).toHaveLength(5);
    });

    it('should render nothing for a gateway without the cohorts endpoint', async () => {
        const { wrapper } = await mountSummary(() => fakeResponse(404));

        expect(wrapper.text()).toBe('');
    });
});

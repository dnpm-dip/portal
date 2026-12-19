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
import RQuerySummaryCohorts from '../../../src/runtime/components/core/RQuerySummaryCohorts.vue';
import { RDHTTPClient, provideHTTPClient } from '../../../src/runtime/core';
import { QueryURLFilterKey } from '../../../src/runtime/constants';
import type { QuerySession, QuerySummaryCohorts } from '../../../src/runtime/domains';

enableAutoUnmount(afterEach);

const phenopacket = {
    code: 'phenopacket-store-2024',
    display: 'Phenopacket Store',
    system: 'dnpm-dip/cohort',
};
const lirical = {
    code: 'lirical-2020',
    display: 'LIRICAL (Robinson et al. 2020)',
    system: 'dnpm-dip/cohort',
};
const kaschta = { code: 'kaschta-2025', system: 'dnpm-dip/cohort' };

const summary : QuerySummaryCohorts = {
    patientCount: 4,
    sourceCohortDistribution: {
        total: 4,
        elements: [
            { key: lirical, value: { count: 1, percent: 25 } },
            { key: phenopacket, value: { count: 3, percent: 75 } },
        ],
    },
    cohortDistribution: {
        total: 4,
        elements: [
            { key: kaschta, value: { count: 1, percent: 25 } },
            { key: phenopacket, value: { count: 3, percent: 75 } },
            { key: lirical, value: { count: 4, percent: 100 } },
        ],
    },
};

const monies = {
    code: 'monies-2017',
    display: 'Monies 2017',
    system: 'dnpm-dip/cohort',
};
const moniesEsm = {
    code: 'monies-2017-esm',
    display: 'Monies 2017 (ESM)',
    system: 'dnpm-dip/cohort',
};
const denovo = {
    code: 'denovo-db',
    display: 'denovo-db',
    system: 'dnpm-dip/cohort-group',
};
const phenopacketGroup = { ...phenopacket, system: 'dnpm-dip/cohort-group' };

// Two of the four denovo-db patients are in both Monies cohorts, so the group counts them once.
const grouped : QuerySummaryCohorts = {
    patientCount: 10,
    sourceCohortDistribution: {
        total: 10,
        elements: [
            { key: monies, value: { count: 3, percent: 30 } },
            { key: moniesEsm, value: { count: 1, percent: 10 } },
            { key: phenopacket, value: { count: 6, percent: 60 } },
        ],
    },
    cohortDistribution: {
        total: 10,
        elements: [
            { key: monies, value: { count: 3, percent: 30 } },
            { key: moniesEsm, value: { count: 3, percent: 30 } },
            { key: phenopacket, value: { count: 6, percent: 60 } },
        ],
    },
    sourceGroupDistribution: {
        total: 10,
        elements: [
            { key: denovo, value: { count: 4, percent: 40 } },
            { key: phenopacketGroup, value: { count: 6, percent: 60 } },
        ],
    },
    groupDistribution: {
        total: 10,
        elements: [
            { key: denovo, value: { count: 4, percent: 40 } },
            { key: phenopacketGroup, value: { count: 6, percent: 60 } },
        ],
    },
    groups: [
        { group: denovo, cohorts: [monies, moniesEsm] },
        { group: phenopacketGroup, cohorts: [phenopacket] },
    ],
};

const empty : QuerySummaryCohorts = {
    patientCount: 2,
    sourceCohortDistribution: { total: 2, elements: [] },
    cohortDistribution: { total: 2, elements: [] },
};

async function mountSummary(handler: FakeHandler = () => summary) {
    let store : ReturnType<typeof useQueryFilterStore>;
    let eventBus : ReturnType<typeof injectQueryEventBus>;
    const mounted = mountComponent(RQuerySummaryCohorts, { queryId: 'q-1' }, { 'GET /rd/queries/:id/cohorts': handler }, {
        onApp: (app, client) => {
            provideHTTPClient(new RDHTTPClient(client), app);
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

describe('RQuerySummaryCohorts', () => {
    it('should load the cohort summary with the committed filters', async () => {
        const { client } = await mountSummary();

        expect(client.requests[0]?.method).toBe('GET');
        expect(client.requests[0]?.url).toContain('/rd/queries/q-1/cohorts');
        expect(client.requests[0]?.url).not.toContain('?');
    });

    it('should render one horizontal bar per cohort, largest first, scaled to all patients', async () => {
        const { wrapper } = await mountSummary();

        const memberships = section(wrapper, 'memberships');
        const bars = memberships.findAll('[data-cohort-bar]');

        expect(memberships.text()).toContain('Kohorten-Zugehörigkeit (N = 4)');
        expect(bars.map((bar) => bar.get('span').text())).toEqual([
            'LIRICAL (Robinson et al. 2020)',
            'Phenopacket Store',
            'kaschta-2025',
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

        expect(store.getItems(QueryURLFilterKey.COHORT_CODE)).toEqual([phenopacket]);
        expect(store.dirty).toBe(false);
        expect(client.requests).toHaveLength(2);
        expect(decodeURIComponent(client.requests[1]?.url ?? '')).toContain('cohort[code]=phenopacket-store-2024|dnpm-dip/cohort');
        expect(section(wrapper, 'memberships').findAll('[data-cohort-bar] button')[1]!.attributes('aria-pressed')).toBe('true');

        await section(wrapper, 'memberships').findAll('[data-cohort-bar] button')[1]!.trigger('click');
        await flushPromises();

        expect(store.getItems(QueryURLFilterKey.COHORT_CODE)).toEqual([]);
        expect(client.requests[2]?.url).not.toContain('?');
    });

    it('should show the last committed filter when a bar is clicked while a request is pending', async () => {
        const kaschtaOnly : QuerySummaryCohorts = {
            patientCount: 1,
            sourceCohortDistribution: { total: 1, elements: [{ key: phenopacket, value: { count: 1, percent: 100 } }] },
            cohortDistribution: { total: 1, elements: [{ key: kaschta, value: { count: 1, percent: 100 } }] },
        };
        const liricalOnly : QuerySummaryCohorts = {
            patientCount: 2,
            sourceCohortDistribution: { total: 2, elements: [{ key: lirical, value: { count: 2, percent: 100 } }] },
            cohortDistribution: { total: 2, elements: [{ key: lirical, value: { count: 2, percent: 100 } }] },
        };
        const kaschtaRequest = Promise.withResolvers<QuerySummaryCohorts>();
        const {
            wrapper,
            client,
            store,
        } = await mountSummary((request) => {
            const url = decodeURIComponent(request.url);

            if (url.includes('cohort[code]=kaschta-2025')) {
                return kaschtaRequest.promise;
            }

            return url.includes('cohort[code]=lirical-2020') ? liricalOnly : summary;
        });

        const membershipButton = (label: string) => section(wrapper, 'memberships').findAll('[data-cohort-bar] button')
            .find((button) => button.text().includes(label))!;

        await membershipButton('kaschta-2025').trigger('click');
        await flushPromises();
        await membershipButton('LIRICAL').trigger('click');
        await flushPromises();

        kaschtaRequest.resolve(kaschtaOnly);
        await flushPromises();

        expect(store.getItems(QueryURLFilterKey.COHORT_CODE)).toEqual([lirical]);
        expect(client.requests).toHaveLength(3);
        expect(decodeURIComponent(client.requests[2]?.url ?? '')).toContain('cohort[code]=lirical-2020|dnpm-dip/cohort');
        expect(section(wrapper, 'memberships').text()).toContain('Kohorten-Zugehörigkeit (N = 2)');
        expect(membershipButton('LIRICAL').attributes('aria-pressed')).toBe('true');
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

        expect(store.getItems(QueryURLFilterKey.COHORT_CODE)).toEqual([]);
        expect(client.requests).toHaveLength(1);

        // a membership filter does not mark the source bar of the same cohort as selected
        await section(wrapper, 'memberships').findAll('[data-cohort-bar] button')[0]!.trigger('click');
        await flushPromises();

        expect(store.getItems(QueryURLFilterKey.COHORT_CODE)).toEqual([lirical]);
        expect(section(wrapper, 'source').findAll('.font-semibold')).toHaveLength(0);
        expect(section(wrapper, 'memberships').findAll('[data-cohort-bar] button')[0]!.attributes('title'))
            .toContain('Klicken, um nach dieser Kohorte zu filtern.');
    });

    it('should reload with the committed filters of the filter panel', async () => {
        const { client, store } = await mountSummary();

        store.setItems(QueryURLFilterKey.COHORT_CODE, [{ code: 'kaschta-2025' }]);
        store.commit();
        await flushPromises();

        expect(client.requests).toHaveLength(2);
        expect(decodeURIComponent(client.requests[1]?.url ?? '')).toContain('cohort[code]=kaschta-2025');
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

        eventBus.emit(QueryEventBusEventName.SESSION_UPDATED, session, 'rd');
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

    it('should render one bar per cohort without toggles for a gateway without cohort groups', async () => {
        const { wrapper } = await mountSummary();

        expect(wrapper.findAll('[data-cohort-group]')).toHaveLength(0);
        expect(wrapper.findAll('[data-cohort-group-toggle]')).toHaveLength(0);
        expect(wrapper.text()).not.toContain('Sammlung');
    });

    describe('with cohort groups', () => {
        const groupBar = (wrapper: Awaited<ReturnType<typeof mountSummary>>['wrapper'], id: string) => section(wrapper, id)
            .get('[data-cohort-group="denovo-db"]');

        it('should show one bar per group, a group with one cohort as that cohort', async () => {
            const { wrapper } = await mountSummary(() => grouped);

            const memberships = section(wrapper, 'memberships');
            const bars = memberships.findAll('[data-cohort-bar]');

            expect(memberships.text()).toContain('Kohorten-Zugehörigkeit (N = 10)');
            expect(bars.map((bar) => bar.get('span').text())).toEqual(['Phenopacket Store', 'denovo-db']);
            expect(bars.map((bar) => (bar.get('[data-cohort-bar-fill]').element as HTMLElement).style.width)).toEqual(['60%', '40%']);
            expect(bars[1]!.text()).toContain('4 (40,0 %)');
            expect(bars[0]!.attributes('data-cohort-group')).toBeUndefined();
            expect(bars[0]!.find('[data-cohort-group-toggle]').exists()).toBe(false);
            expect(bars[0]!.get('button').attributes('title')).toContain('Klicken, um nach dieser Kohorte zu filtern.');

            const toggle = groupBar(wrapper, 'memberships').get('[data-cohort-group-toggle]');

            expect(toggle.attributes('aria-expanded')).toBe('false');
            expect(toggle.attributes('aria-label')).toBe('denovo-db: 2 Kohorten anzeigen');
            expect(groupBar(wrapper, 'memberships').get('button').attributes('title'))
                .toContain('Klicken, um nach allen Kohorten dieser Sammlung zu filtern.');
            expect(memberships.findAll('[data-cohort-child]')).toHaveLength(0);
            expect(section(wrapper, 'source').text()).toContain('Quell-Kohorte (N = 10)');
            expect(wrapper.text()).toContain('Eine Sammlung zählt jeden Patienten einmal, auch wenn er mehreren ihrer Kohorten angehört.');
        });

        it('should expand a group to its cohorts and collapse it again', async () => {
            const { wrapper, client } = await mountSummary(() => grouped);

            await groupBar(wrapper, 'memberships').get('[data-cohort-group-toggle]').trigger('click');

            const toggle = groupBar(wrapper, 'memberships').get('[data-cohort-group-toggle]');
            const children = section(wrapper, 'memberships').findAll('[data-cohort-child]');

            expect(toggle.attributes('aria-expanded')).toBe('true');
            expect(toggle.attributes('aria-label')).toBe('denovo-db: 2 Kohorten ausblenden');
            expect(children.map((child) => child.get('span').text())).toEqual(['Monies 2017', 'Monies 2017 (ESM)']);
            expect(children.map((child) => child.text())).toEqual([
                expect.stringContaining('3 (30,0 %)'),
                expect.stringContaining('3 (30,0 %)'),
            ]);
            expect(section(wrapper, 'source').findAll('[data-cohort-child]')).toHaveLength(0);

            await toggle.trigger('click');

            expect(section(wrapper, 'memberships').findAll('[data-cohort-child]')).toHaveLength(0);
            expect(client.requests).toHaveLength(1);
        });

        it('should filter by all cohorts of a clicked group and clear the filter on a second click', async () => {
            const {
                wrapper,
                client,
                store,
            } = await mountSummary(() => grouped);

            await groupBar(wrapper, 'memberships').get('button').trigger('click');
            await flushPromises();

            expect(store.getItems(QueryURLFilterKey.COHORT_CODE)).toEqual([monies, moniesEsm]);
            expect(store.dirty).toBe(false);
            expect(client.requests).toHaveLength(2);
            expect(decodeURIComponent(client.requests[1]?.url ?? '')).toContain('cohort[code]=monies-2017|dnpm-dip/cohort,monies-2017-esm|dnpm-dip/cohort');
            expect(groupBar(wrapper, 'memberships').get('button').attributes('aria-pressed')).toBe('true');

            // a fully selected group stays collapsed
            expect(section(wrapper, 'memberships').findAll('[data-cohort-child]')).toHaveLength(0);

            await groupBar(wrapper, 'memberships').get('button').trigger('click');
            await flushPromises();

            expect(store.getItems(QueryURLFilterKey.COHORT_CODE)).toEqual([]);
            expect(client.requests[2]?.url).not.toContain('?');
        });

        it('should keep a fully selected group collapsed in a broader selection and narrow the filter to a clicked group', async () => {
            const {
                wrapper,
                client,
                store,
            } = await mountSummary(() => grouped);

            store.setItems(QueryURLFilterKey.COHORT_CODE, [{ code: 'monies-2017' }, { code: 'monies-2017-esm' }, { code: 'phenopacket-store-2024' }]);
            await flushPromises();

            expect(groupBar(wrapper, 'memberships').get('button').attributes('aria-pressed')).toBe('true');
            expect(groupBar(wrapper, 'memberships').get('[data-cohort-group-toggle]').attributes('aria-expanded')).toBe('false');
            expect(section(wrapper, 'memberships').findAll('[data-cohort-child]')).toHaveLength(0);

            await groupBar(wrapper, 'memberships').get('button').trigger('click');
            await flushPromises();

            expect(store.getItems(QueryURLFilterKey.COHORT_CODE)).toEqual([monies, moniesEsm]);
            expect(client.requests).toHaveLength(2);

            await groupBar(wrapper, 'memberships').get('button').trigger('click');
            await flushPromises();

            expect(store.getItems(QueryURLFilterKey.COHORT_CODE)).toEqual([]);
        });

        it('should mark a partly selected group as mixed and filter by one cohort from a child bar', async () => {
            const {
                wrapper,
                client,
                store,
            } = await mountSummary(() => grouped);

            store.setItems(QueryURLFilterKey.COHORT_CODE, [{ code: 'monies-2017' }]);
            await flushPromises();

            expect(groupBar(wrapper, 'memberships').get('button').attributes('aria-pressed')).toBe('mixed');
            expect(groupBar(wrapper, 'memberships').get('button').classes()).not.toContain('font-semibold');
            expect(groupBar(wrapper, 'memberships').get('[data-cohort-group-toggle]').attributes('aria-expanded')).toBe('true');

            const childButton = (label: string) => section(wrapper, 'memberships').findAll('[data-cohort-child] button')
                .find((button) => button.get('span').text() === label)!;

            expect(childButton('Monies 2017').attributes('aria-pressed')).toBe('true');
            expect(childButton('Monies 2017 (ESM)').attributes('aria-pressed')).toBe('false');
            expect(childButton('Monies 2017 (ESM)').attributes('title')).toContain('Klicken, um nach dieser Kohorte zu filtern.');

            await childButton('Monies 2017 (ESM)').trigger('click');
            await flushPromises();

            expect(store.getItems(QueryURLFilterKey.COHORT_CODE)).toEqual([moniesEsm]);
            expect(client.requests).toHaveLength(2);
            expect(decodeURIComponent(client.requests[1]?.url ?? '')).toContain('cohort[code]=monies-2017-esm|dnpm-dip/cohort');
            expect(childButton('Monies 2017 (ESM)').attributes('aria-pressed')).toBe('true');
            expect(groupBar(wrapper, 'memberships').get('button').attributes('aria-pressed')).toBe('mixed');

            // collapsed by the user, a group with a selected cohort stays collapsed
            await groupBar(wrapper, 'memberships').get('[data-cohort-group-toggle]').trigger('click');

            expect(section(wrapper, 'memberships').findAll('[data-cohort-child]')).toHaveLength(0);
        });

        it('should expand the source groups without making them filter', async () => {
            const {
                wrapper,
                client,
                store,
            } = await mountSummary(() => grouped);

            store.setItems(QueryURLFilterKey.COHORT_CODE, [{ code: 'monies-2017' }]);
            await flushPromises();

            const source = section(wrapper, 'source');

            expect(source.findAll('[aria-pressed]')).toHaveLength(0);
            expect(source.findAll('[data-cohort-child]')).toHaveLength(0);
            expect(groupBar(wrapper, 'source').get('div').attributes('title')).toContain('Quell-Kohorte aus dieser Sammlung bei 4 der 10 Patienten');

            await groupBar(wrapper, 'source').get('[data-cohort-group-toggle]').trigger('click');

            const children = section(wrapper, 'source').findAll('[data-cohort-child]');

            expect(children.map((child) => child.get('span').text())).toEqual(['Monies 2017', 'Monies 2017 (ESM)']);
            expect(children.map((child) => child.text())).toEqual([
                expect.stringContaining('3 (30,0 %)'),
                expect.stringContaining('1 (10,0 %)'),
            ]);
            expect(section(wrapper, 'source').findAll('[aria-pressed]')).toHaveLength(0);
            expect(section(wrapper, 'source').findAll('.font-semibold')).toHaveLength(0);

            for (const bar of section(wrapper, 'source').findAll('[data-cohort-bar] div')) {
                await bar.trigger('click');
            }

            await flushPromises();

            expect(store.getItems(QueryURLFilterKey.COHORT_CODE)).toEqual([{ code: 'monies-2017' }]);
            expect(client.requests).toHaveLength(1);
        });
    });

    it('should render nothing for a gateway without the cohorts endpoint', async () => {
        const { wrapper } = await mountSummary(() => fakeResponse(404));

        expect(wrapper.text()).toBe('');
    });
});

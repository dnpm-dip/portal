import type { QueryBase } from '@dnpm-dip/http-kit';
import { enableAutoUnmount, flushPromises } from '@vue/test-utils';
import {
    afterEach,
    expect,
    it,
    vi,
} from 'vitest';
import Page from '../../../src/runtime/pages/index.vue';
import type { QuerySummaryCohorts } from '../../../src/runtime/domains';
import { mountModuleComponent } from '../../utils';

// The prepared queries and the search form are not under test.
vi.mock('@dnpm-dip/vue', async (importOriginal) => {
    const actual = await importOriginal<Record<string, unknown>>();
    const { defineComponent } = await import('vue');

    return {
        ...actual,
        DPreparedQueryContainer: defineComponent({ name: 'DPreparedQueryContainer', setup: () => () => null }),
    };
});

enableAutoUnmount(afterEach);

const session : QueryBase = {
    id: 'directory',
    mode: { code: 'local' },
    submittedAt: new Date().toISOString(),
    expiresAfter: 600,
    lastUpdate: new Date().toISOString(),
    peers: [],
    querier: 'tester',
};

const cohort = (code: string) => ({ code, system: 'dnpm-dip/cohort' });
const group = (code: string) => ({ code, system: 'dnpm-dip/cohort-group' });

const summary : QuerySummaryCohorts = {
    patientCount: 85022,
    sourceCohortDistribution: { total: 85022, elements: [] },
    cohortDistribution: {
        total: 85022,
        elements: [
            { key: cohort('monies-2017'), value: { count: 10, percent: 0 } },
            { key: cohort('monies-2017-esm'), value: { count: 10, percent: 0 } },
            { key: cohort('phenopacket-store-2024'), value: { count: 85000, percent: 99.97 } },
        ],
    },
};

const grouped : QuerySummaryCohorts = {
    ...summary,
    groupDistribution: {
        total: 85022,
        elements: [
            { key: group('denovo-db'), value: { count: 15, percent: 0 } },
            { key: group('phenopacket-store-2024'), value: { count: 85000, percent: 99.97 } },
        ],
    },
    groups: [
        { group: group('denovo-db'), cohorts: [cohort('monies-2017'), cohort('monies-2017-esm')] },
        { group: group('phenopacket-store-2024'), cohorts: [cohort('phenopacket-store-2024')] },
    ],
};

async function mountPage(entity: QuerySummaryCohorts) {
    const mounted = mountModuleComponent(Page, {}, {
        'POST /mtb/queries': () => session,
        'GET /mtb/queries/directory/cohorts': () => entity,
    });

    await flushPromises();

    return mounted;
}

it('shows the cases, the groups and the cohorts of the local data set', async () => {
    const { wrapper } = await mountPage(grouped);
    const stats = wrapper.get('[data-testid="database-stats"]');

    expect(stats.text().replaceAll(/\s+/g, ' ')).toBe('85.022 Fälle aus 2 Sammlungen mit 3 Kohorten/Studien');
    expect(stats.findAll('strong').map((node) => node.text())).toEqual(['85.022', '2', '3']);
    expect(stats.attributes('title')).toBe('Fälle, Sammlungen und Kohorten/Studien im lokalen Datenbestand');
});

it('shows the cases and the cohorts for a gateway without cohort groups', async () => {
    const { wrapper } = await mountPage(summary);
    const stats = wrapper.get('[data-testid="database-stats"]');

    expect(stats.text().replaceAll(/\s+/g, ' ')).toBe('85.022 Fälle aus 3 Kohorten/Studien');
    expect(stats.findAll('strong').map((node) => node.text())).toEqual(['85.022', '3']);
    expect(stats.attributes('title')).toBe('Fälle und Kohorten/Studien im lokalen Datenbestand');
});

it('shows the cases and the cohorts when every cohort is a group of its own (empty catalogue)', async () => {
    const { wrapper } = await mountPage({
        ...summary,
        groupDistribution: {
            ...summary.cohortDistribution,
            elements: summary.cohortDistribution.elements.map((element) => ({ ...element, key: group(element.key.code) })),
        },
        groups: summary.cohortDistribution.elements.map((element) => ({ group: group(element.key.code), cohorts: [element.key] })),
    });

    expect(wrapper.get('[data-testid="database-stats"]').text().replaceAll(/\s+/g, ' ')).toBe('85.022 Fälle aus 3 Kohorten/Studien');
});

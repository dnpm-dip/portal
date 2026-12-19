import { enableAutoUnmount, flushPromises } from '@vue/test-utils';
import {
    afterEach,
    describe,
    expect,
    it,
} from 'vitest';
import { Suspense, defineComponent, h } from 'vue';
import type { App } from 'vue';
import { fakeResponse } from '@dnpm-dip/http-kit/testing';
import { useQueryFilterStore } from '@dnpm-dip/vue';
import type { QueryFilterStore } from '@dnpm-dip/vue';
import type { FakeHandler } from '@dnpm-dip/http-kit/testing';
import RQueryCohortFilter from '../../../src/runtime/components/core/RQueryCohortFilter.vue';
import { QueryURLFilterKey } from '../../../src/runtime/constants';
import type { QueryCohortFilter, QuerySummaryCohorts } from '../../../src/runtime/domains';
import { mountModuleComponent } from '../../utils';

enableAutoUnmount(afterEach);

const filter : QueryCohortFilter = {
    code: [
        {
            code: 'phenopacket-store-2024',
            display: 'Phenopacket Store',
            system: 'dnpm-dip/cohort',
        },
        {
            code: 'kaschta-2025',
            display: 'Kaschta 2025',
            system: 'dnpm-dip/cohort',
        },
        {
            code: 'lirical-2020',
            display: 'LIRICAL (Robinson et al. 2020)',
            system: 'dnpm-dip/cohort',
        },
    ],
};

const cohorts : QuerySummaryCohorts = {
    patientCount: 0,
    sourceCohortDistribution: { total: 0, elements: [] },
    cohortDistribution: { total: 0, elements: [] },
};

/**
 * RQueryCohortFilter declares `async setup()`, so Vue only renders it
 * inside a Suspense boundary — Nuxt provides one per page, @vue/test-utils
 * does not.
 */
const SuspenseHost = defineComponent({
    props: {
        queryId: {
            type: String,
            required: true,
        },
    },
    setup(props) {
        return () => h(Suspense, null, { default: () => h(RQueryCohortFilter, { queryId: props.queryId }) });
    },
});

async function mountFilter(
    handler: FakeHandler = () => filter,
    seed?: (store: QueryFilterStore) => void,
) {
    const mounted = mountModuleComponent(SuspenseHost, { queryId: 'q-1' }, {
        'GET /rd/queries/:id/filters/cohort': handler,
        'GET /rd/queries/:id/cohorts': () => cohorts,
    });
    const store = useQueryFilterStore(mounted.pinia, mounted.wrapper.vm.$.appContext.app as App);

    seed?.(store);

    await flushPromises();

    return {
        ...mounted,
        instance: mounted.wrapper.findComponent(RQueryCohortFilter),
        store,
    };
}

describe('RQueryCohortFilter', () => {
    it('should read the cohort filter of the given query', async () => {
        const { client } = await mountFilter();

        expect(client.requests[0]?.method).toBe('GET');
        expect(client.requests[0]?.url).toContain('/rd/queries/q-1/filters/cohort');
    });

    it('should render the filter box with the cohort displays', async () => {
        const { wrapper } = await mountFilter();

        expect(wrapper.text()).toContain('Kohorte');
        expect(wrapper.findAll('.form-check').map((node) => node.attributes('title'))).toEqual([
            'kaschta-2025',
            'lirical-2020',
            'phenopacket-store-2024',
        ]);
        expect(wrapper.text()).toContain('Phenopacket Store');
    });

    it('should preselect every available cohort and leave the store key empty', async () => {
        const { instance, store } = await mountFilter();

        expect(instance.vm.items).toEqual(['kaschta-2025', 'lirical-2020', 'phenopacket-store-2024']);
        expect(store.getItems(QueryURLFilterKey.COHORT_CODE)).toEqual([]);
        expect(store.buildURLRecord()).toEqual({});
        expect(instance.vm.active).toBe(false);
    });

    it('should write the selected subset under cohort[code] and serialize it for requests', async () => {
        const {
            wrapper,
            instance,
            store,
            moduleClient,
            client,
        } = await mountFilter();

        await wrapper.findComponent({ name: 'VCFormCheckboxGroup' })
            .emit('update:modelValue', ['lirical-2020', 'phenopacket-store-2024']);

        expect(QueryURLFilterKey.COHORT_CODE).toBe('cohort[code]');
        expect(store.getItems(QueryURLFilterKey.COHORT_CODE)).toEqual([
            { code: 'lirical-2020' },
            { code: 'phenopacket-store-2024' },
        ]);
        expect(store.buildURLRecord()).toEqual({ 'cohort[code]': 'lirical-2020,phenopacket-store-2024' });
        expect(instance.vm.active).toBe(true);

        await moduleClient.query.getCohorts('q-1', store.buildURLRecord());

        const url = client.requests.at(-1)?.url ?? '';

        expect(url).toContain('/rd/queries/q-1/cohorts?');
        expect(decodeURIComponent(url)).toContain('cohort[code]=lirical-2020,phenopacket-store-2024');
    });

    it('should adopt a preexisting store selection, e.g. from a summary bar click', async () => {
        const { instance } = await mountFilter(
            () => filter,
            (store) => store.setItems(QueryURLFilterKey.COHORT_CODE, [filter.code![0]!]),
        );

        expect(instance.vm.items).toEqual(['phenopacket-store-2024']);
        expect(instance.vm.active).toBe(true);
    });

    it('should follow later store updates of its own key only', async () => {
        const { instance, store } = await mountFilter();

        store.setItems(QueryURLFilterKey.DIAGNOSIS_CATEGORY, [{ code: 'ORPHA:558' }]);
        expect(instance.vm.items).toHaveLength(3);

        store.setItems(QueryURLFilterKey.COHORT_CODE, [{ code: 'kaschta-2025' }]);
        expect(instance.vm.items).toEqual(['kaschta-2025']);
    });

    it('should clear the store key on reset', async () => {
        const {
            wrapper,
            instance,
            store,
        } = await mountFilter();

        await wrapper.findComponent({ name: 'VCFormCheckboxGroup' })
            .emit('update:modelValue', ['lirical-2020']);
        await wrapper.findComponent({ name: 'DQueryFilterBox' }).emit('reset');

        expect(instance.vm.items).toHaveLength(3);
        expect(store.getItems(QueryURLFilterKey.COHORT_CODE)).toEqual([]);
    });

    it.each([
        ['no cohort in the result', () => ({ code: [] } satisfies QueryCohortFilter)],
        ['a failed request', () => fakeResponse(500, { issues: [] })],
    ])('should hide the filter box for %s', async (_label, handler) => {
        const { wrapper, store } = await mountFilter(handler);

        expect(wrapper.findComponent({ name: 'DQueryFilterBox' }).exists()).toBe(false);
        expect(store.getItems(QueryURLFilterKey.COHORT_CODE)).toEqual([]);
    });
});

import { enableAutoUnmount, flushPromises } from '@vue/test-utils';
import {
    afterEach,
    describe,
    expect,
    it,
} from 'vitest';
import { Suspense, defineComponent, h } from 'vue';
import type { App } from 'vue';
import type { Coding } from '@dnpm-dip/http-kit';
import { fakeResponse } from '@dnpm-dip/http-kit/testing';
import { useQueryFilterStore } from '@dnpm-dip/vue';
import type { QueryFilterStore } from '@dnpm-dip/vue';
import type { FakeHandler } from '@dnpm-dip/http-kit/testing';
import MQueryCohortFilter from '../../../src/runtime/components/core/query-filter/MQueryCohortFilter.vue';
import { QueryFilterURLKey } from '../../../src/runtime/constants';
import type { QueryCohortFilter, QuerySummaryCohorts } from '../../../src/runtime/domains';
import { mountModuleComponent } from '../../utils';

enableAutoUnmount(afterEach);

const filter : QueryCohortFilter = {
    code: [
        {
            code: 'msk-impact-2017',
            display: 'MSK-IMPACT 2017 (Zehir et al. 2017)',
            system: 'dnpm-dip/cohort',
        },
        {
            code: 'genie-bpc-2024',
            display: 'GENIE BPC 2024',
            system: 'dnpm-dip/cohort',
        },
        {
            code: 'msk-chord-2024',
            display: 'MSK-CHORD (Jee et al. 2024)',
            system: 'dnpm-dip/cohort',
        },
    ],
};

const [impact, genie, chord] = filter.code! as [Coding, Coding, Coding];
const msk = {
    code: 'msk',
    display: 'MSK',
    system: 'dnpm-dip/cohort-group',
};

const groupedFilter : QueryCohortFilter = {
    code: [impact, genie, chord],
    groups: [
        { group: msk, cohorts: [impact, chord] },
        { group: { ...genie, system: 'dnpm-dip/cohort-group' }, cohorts: [genie] },
    ],
};

const cohorts : QuerySummaryCohorts = {
    patientCount: 0,
    sourceCohortDistribution: { total: 0, elements: [] },
    cohortDistribution: { total: 0, elements: [] },
};

/**
 * MQueryCohortFilter declares `async setup()`, so Vue only renders it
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
        return () => h(Suspense, null, { default: () => h(MQueryCohortFilter, { queryId: props.queryId }) });
    },
});

async function mountFilter(
    handler: FakeHandler = () => filter,
    seed?: (store: QueryFilterStore) => void,
) {
    const mounted = mountModuleComponent(SuspenseHost, { queryId: 'q-1' }, {
        'GET /mtb/queries/:id/filters/cohort': handler,
        'GET /mtb/queries/:id/cohorts': () => cohorts,
    });
    const store = useQueryFilterStore(mounted.pinia, mounted.wrapper.vm.$.appContext.app as App);

    seed?.(store);

    await flushPromises();

    return {
        ...mounted,
        instance: mounted.wrapper.findComponent(MQueryCohortFilter),
        store,
    };
}

describe('MQueryCohortFilter', () => {
    it('should read the cohort filter of the given query', async () => {
        const { client } = await mountFilter();

        expect(client.requests[0]?.method).toBe('GET');
        expect(client.requests[0]?.url).toContain('/mtb/queries/q-1/filters/cohort');
    });

    it('should render the filter box with the cohort displays', async () => {
        const { wrapper } = await mountFilter();

        expect(wrapper.text()).toContain('Kohorte');
        expect(wrapper.findAll('.form-check').map((node) => node.attributes('title'))).toEqual([
            'genie-bpc-2024',
            'msk-chord-2024',
            'msk-impact-2017',
        ]);
        expect(wrapper.text()).toContain('MSK-IMPACT 2017 (Zehir et al. 2017)');
    });

    it('should preselect every available cohort and leave the store key empty', async () => {
        const { instance, store } = await mountFilter();

        expect(instance.vm.items).toEqual(['genie-bpc-2024', 'msk-chord-2024', 'msk-impact-2017']);
        expect(store.getItems(QueryFilterURLKey.COHORT_CODE)).toEqual([]);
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
            .emit('update:modelValue', ['msk-chord-2024', 'msk-impact-2017']);

        expect(QueryFilterURLKey.COHORT_CODE).toBe('cohort[code]');
        expect(store.getItems(QueryFilterURLKey.COHORT_CODE)).toEqual([
            { code: 'msk-chord-2024' },
            { code: 'msk-impact-2017' },
        ]);
        expect(store.buildURLRecord()).toEqual({ 'cohort[code]': 'msk-chord-2024,msk-impact-2017' });
        expect(instance.vm.active).toBe(true);

        await moduleClient.query.getCohorts('q-1', store.buildURLRecord());

        const url = client.requests.at(-1)?.url ?? '';

        expect(url).toContain('/mtb/queries/q-1/cohorts?');
        expect(decodeURIComponent(url)).toContain('cohort[code]=msk-chord-2024,msk-impact-2017');
    });

    it('should adopt a preexisting store selection, e.g. from a summary bar click', async () => {
        const { instance } = await mountFilter(
            () => filter,
            (store) => store.setItems(QueryFilterURLKey.COHORT_CODE, [filter.code![0]!]),
        );

        expect(instance.vm.items).toEqual(['msk-impact-2017']);
        expect(instance.vm.active).toBe(true);
    });

    it('should follow later store updates of its own key only', async () => {
        const { instance, store } = await mountFilter();

        store.setItems(QueryFilterURLKey.DIAGNOSIS_CODE, [{ code: 'C50' }]);
        expect(instance.vm.items).toHaveLength(3);

        store.setItems(QueryFilterURLKey.COHORT_CODE, [{ code: 'genie-bpc-2024' }]);
        expect(instance.vm.items).toEqual(['genie-bpc-2024']);
    });

    it('should clear the store key on reset', async () => {
        const {
            wrapper,
            instance,
            store,
        } = await mountFilter();

        await wrapper.findComponent({ name: 'VCFormCheckboxGroup' })
            .emit('update:modelValue', ['msk-chord-2024']);
        await wrapper.findComponent({ name: 'DQueryFilterBox' }).emit('reset');

        expect(instance.vm.items).toHaveLength(3);
        expect(store.getItems(QueryFilterURLKey.COHORT_CODE)).toEqual([]);
    });

    describe('with cohort groups', () => {
        const groupCheckbox = (wrapper: Awaited<ReturnType<typeof mountFilter>>['wrapper']) => wrapper
            .get('[data-cohort-group="msk"] [role="checkbox"]');
        const groupToggle = (wrapper: Awaited<ReturnType<typeof mountFilter>>['wrapper']) => wrapper
            .get('[data-cohort-group="msk"] [data-cohort-group-toggle]');
        const visibleCohorts = (wrapper: Awaited<ReturnType<typeof mountFilter>>['wrapper']) => wrapper.findAll('.form-check')
            .map((node) => node.attributes('title'));

        it('should list the groups, a group with one cohort as that cohort, and preselect every cohort', async () => {
            const {
                wrapper,
                instance,
                store,
            } = await mountFilter(() => groupedFilter);

            expect(wrapper.findAll('[data-cohort-group]').map((node) => node.attributes('title'))).toEqual(['msk']);
            expect(wrapper.get('[data-cohort-group="msk"]').text()).toContain('MSK');
            expect(visibleCohorts(wrapper)).toEqual(['genie-bpc-2024']);
            expect(groupCheckbox(wrapper).attributes('aria-checked')).toBe('true');
            expect(groupToggle(wrapper).attributes('aria-expanded')).toBe('false');
            expect(groupToggle(wrapper).attributes('aria-label')).toBe('MSK: 2 Kohorten anzeigen');
            expect(instance.vm.total).toBe(2);
            expect(instance.vm.items).toEqual(['genie-bpc-2024', 'msk-chord-2024', 'msk-impact-2017']);
            expect(store.getItems(QueryFilterURLKey.COHORT_CODE)).toEqual([]);
        });

        it('should expand a group to the checkboxes of its cohorts', async () => {
            const { wrapper } = await mountFilter(() => groupedFilter);

            await groupToggle(wrapper).trigger('click');

            expect(groupToggle(wrapper).attributes('aria-expanded')).toBe('true');
            expect(groupToggle(wrapper).attributes('aria-label')).toBe('MSK: 2 Kohorten ausblenden');
            expect(visibleCohorts(wrapper)).toEqual(['genie-bpc-2024', 'msk-chord-2024', 'msk-impact-2017']);
            expect(wrapper.text()).toContain('MSK-CHORD (Jee et al. 2024)');

            await groupToggle(wrapper).trigger('click');

            expect(visibleCohorts(wrapper)).toEqual(['genie-bpc-2024']);
        });

        it('should deselect and select all cohorts of a group with its checkbox and show a partial selection', async () => {
            const {
                wrapper,
                instance,
                store,
            } = await mountFilter(() => groupedFilter);

            await groupCheckbox(wrapper).trigger('click');

            expect(instance.vm.items).toEqual(['genie-bpc-2024']);
            expect(store.getItems(QueryFilterURLKey.COHORT_CODE)).toEqual([{ code: 'genie-bpc-2024' }]);
            expect(groupCheckbox(wrapper).attributes('aria-checked')).toBe('false');

            await groupCheckbox(wrapper).trigger('click');

            expect(instance.vm.items).toEqual(['genie-bpc-2024', 'msk-chord-2024', 'msk-impact-2017']);
            expect(store.getItems(QueryFilterURLKey.COHORT_CODE)).toEqual([]);
            expect(groupCheckbox(wrapper).attributes('aria-checked')).toBe('true');

            await groupToggle(wrapper).trigger('click');
            await wrapper.get('.form-check[title="msk-chord-2024"] [role="checkbox"]').trigger('click');

            expect(store.getItems(QueryFilterURLKey.COHORT_CODE)).toEqual([
                { code: 'genie-bpc-2024' },
                { code: 'msk-impact-2017' },
            ]);
            expect(groupCheckbox(wrapper).attributes('aria-checked')).toBe('mixed');

            await groupCheckbox(wrapper).trigger('click');

            expect(store.getItems(QueryFilterURLKey.COHORT_CODE)).toEqual([]);
            expect(groupCheckbox(wrapper).attributes('aria-checked')).toBe('true');
        });

        it('should adopt a store selection of part of a group and start the group expanded', async () => {
            const { wrapper, instance } = await mountFilter(
                () => groupedFilter,
                (store) => store.setItems(QueryFilterURLKey.COHORT_CODE, [impact]),
            );

            expect(instance.vm.items).toEqual(['msk-impact-2017']);
            expect(groupCheckbox(wrapper).attributes('aria-checked')).toBe('mixed');
            expect(groupToggle(wrapper).attributes('aria-expanded')).toBe('true');
            expect(visibleCohorts(wrapper)).toEqual(['genie-bpc-2024', 'msk-chord-2024', 'msk-impact-2017']);
            expect(wrapper.get('.form-check[title="msk-impact-2017"] [role="checkbox"]').attributes('aria-checked')).toBe('true');
            expect(wrapper.get('.form-check[title="genie-bpc-2024"] [role="checkbox"]').attributes('aria-checked')).toBe('false');
        });

        it('should keep an adopted partly selected group expanded while the user checks and unchecks its cohorts', async () => {
            const { wrapper } = await mountFilter(
                () => groupedFilter,
                (store) => store.setItems(QueryFilterURLKey.COHORT_CODE, [impact]),
            );

            await wrapper.get('.form-check[title="msk-chord-2024"] [role="checkbox"]').trigger('click');

            expect(groupCheckbox(wrapper).attributes('aria-checked')).toBe('true');
            expect(groupToggle(wrapper).attributes('aria-expanded')).toBe('true');

            await wrapper.get('.form-check[title="msk-impact-2017"] [role="checkbox"]').trigger('click');
            await wrapper.get('.form-check[title="msk-chord-2024"] [role="checkbox"]').trigger('click');

            expect(groupCheckbox(wrapper).attributes('aria-checked')).toBe('false');
            expect(groupToggle(wrapper).attributes('aria-expanded')).toBe('true');
        });
    });

    it.each([
        ['no cohort in the result', () => ({ code: [] } satisfies QueryCohortFilter)],
        ['a failed request', () => fakeResponse(500, { issues: [] })],
    ])('should hide the filter box for %s', async (_label, handler) => {
        const { wrapper, store } = await mountFilter(handler);

        expect(wrapper.findComponent({ name: 'DQueryFilterBox' }).exists()).toBe(false);
        expect(store.getItems(QueryFilterURLKey.COHORT_CODE)).toEqual([]);
    });
});

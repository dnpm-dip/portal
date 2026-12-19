import type { FakeHandlerMap } from '@dnpm-dip/http-kit/testing';
import { flushPromises } from '@vue/test-utils';
import {
    describe,
    expect,
    it,
    vi,
} from 'vitest';
import { defineComponent, h } from 'vue';
import type { Component } from 'vue';
import type { LocationQueryRaw } from 'vue-router';
import MQuerySummaryCoarseTherapyResponses from '../../../src/runtime/components/core/query-summary/MQuerySummaryCoarseTherapyResponses.vue';
import MQuerySummaryGeneAlterations from '../../../src/runtime/components/core/query-summary/MQuerySummaryGeneAlterations.vue';
import MQuerySummaryTherapyResponses from '../../../src/runtime/components/core/query-summary/MQuerySummaryTherapyResponses.vue';
import { createTestRouter, mountModuleComponent } from '../../utils';

const path = '/mtb/query/q-1/summary/table';

async function mountAt(component: Component, query: LocationQueryRaw, handlers: FakeHandlerMap = {}) {
    const router = createTestRouter();

    await router.push({ path, query });

    const mounted = mountModuleComponent(component, { queryId: 'q-1' }, handlers, router);

    await flushPromises();

    const sortParams = () => mounted.client.requests
        .map((request) => new URL(request.url ?? '', 'http://core.fake.test').searchParams.get('sort'));

    const indicators = () => mounted.wrapper.findAllComponents({ name: 'VCTableSortIndicators' });

    return {
        ...mounted, 
        sortParams, 
        indicators, 
    };
}

describe.each([
    {
        name: 'MQuerySummaryGeneAlterations',
        component: MQuerySummaryGeneAlterations,
        key: 'geneAlterationSort',
        stored: '-tumorEntity,gene,count',
        sent: '-tumorEntity.code,alteration.gene.code,count',
        unsortable: 'alteration',
    },
    {
        name: 'MQuerySummaryTherapyResponses',
        component: MQuerySummaryTherapyResponses,
        key: 'therapyResponseSort',
        stored: '-tumorEntity,supportingAlteration,orr',
        sent: '-tumorEntity.display,supportingAlteration.gene.display,orr',
        unsortable: 'medications',
    },
    {
        name: 'MQuerySummaryCoarseTherapyResponses',
        component: MQuerySummaryCoarseTherapyResponses,
        key: 'coarseTherapyResponseSort',
        stored: '-tumorEntity,countResponderPFSRatio',
        sent: '-tumorEntity.display,countResponderPFSRatio',
        unsortable: 'supportingAlterations',
    },
])('$name sort order', ({
    component,
    key,
    stored,
    sent,
    unsortable,
}) => {
    it('should load unsorted without a query value', async () => {
        const { sortParams } = await mountAt(component, {});

        expect(sortParams()).toEqual([null]);
    });

    it('should restore the order from the route query', async () => {
        const { sortParams } = await mountAt(component, { [key]: stored });

        expect(sortParams()).toEqual([sent]);
    });

    it('should ignore unknown and unsortable keys', async () => {
        const { sortParams } = await mountAt(component, { [key]: `unknown,${unsortable},-count` });

        expect(sortParams()).toEqual(['-count']);
    });

    it('should write a new order once, send one request and keep other parameters', async () => {
        const {
            router,
            indicators,
            sortParams,
        } = await mountAt(component, { preparedQueryId: 'p-1' });
        const replace = vi.spyOn(router, 'replace');

        indicators()[0]?.vm.$emit('update:sort', [
            { key: 'count', direction: 'desc' },
            { key: 'tumorEntity', direction: 'asc' },
        ]);
        await flushPromises();

        expect(replace).toHaveBeenCalledTimes(1);
        expect(router.currentRoute.value.query).toEqual({ preparedQueryId: 'p-1', [key]: '-count,tumorEntity' });
        expect(sortParams()).toHaveLength(2);
        expect(sortParams()[1]).toMatch(/^-count,tumorEntity\./);
    });

    it('should remove the parameter when the order is cleared', async () => {
        const {
            router,
            indicators,
            sortParams,
        } = await mountAt(component, { preparedQueryId: 'p-1', [key]: 'count' });

        indicators()[0]?.vm.$emit('update:sort', []);
        await flushPromises();

        expect(router.currentRoute.value.query).toEqual({ preparedQueryId: 'p-1' });
        expect(sortParams()).toEqual(['count', null]);
    });

    it('should refetch on back and forward navigation', async () => {
        const { router, sortParams } = await mountAt(component, { [key]: 'count' });

        await router.push({ path, query: { [key]: '-count' } });
        await flushPromises();
        router.back();
        await flushPromises();
        router.forward();
        await flushPromises();

        expect(sortParams()).toEqual(['count', '-count', 'count', '-count']);
    });

    it('should keep the latest order when an older response arrives last', async () => {
        const pending = new Map<string | null, (value: unknown) => void>();
        const { router, wrapper } = await mountAt(component, { [key]: '-count' }, {
            '*': (request) => {
                const sort = new URL(request.url ?? '', 'http://core.fake.test').searchParams.get('sort');
                const { promise, resolve } = Promise.withResolvers<unknown>();

                pending.set(sort, resolve);

                return promise;
            },
        });

        await router.push({ path, query: { [key]: 'count' } });
        await flushPromises();

        pending.get('count')?.({ entries: [], size: 11 });
        await flushPromises();
        pending.get('-count')?.({ entries: [], size: 22 });
        await flushPromises();

        const { vm } = wrapper.findComponent(component) as unknown as { vm: { total: number, busy: boolean } };

        expect(vm.total).toBe(11);
        expect(vm.busy).toBe(false);
    });

    it('should not refetch when an unrelated parameter changes', async () => {
        const { router, sortParams } = await mountAt(component, { [key]: 'count' });

        await router.push({ path, query: { [key]: 'count', preparedQueryId: 'p-2' } });
        await flushPromises();

        expect(sortParams()).toEqual(['count']);
    });

    it('should not refetch when the page is left', async () => {
        const { router, sortParams } = await mountAt(component, { [key]: 'count' });

        await router.push('/mtb/');
        await flushPromises();

        expect(sortParams()).toEqual(['count']);
    });
});

describe('summary tables mounted together', () => {
    it('should keep both orders when they change in the same tick', async () => {
        const host = defineComponent({
            props: { queryId: { type: String, required: true } },
            setup: (props) => () => [
                h(MQuerySummaryTherapyResponses, { queryId: props.queryId }),
                h(MQuerySummaryCoarseTherapyResponses, { queryId: props.queryId }),
            ],
        });
        const {
            router,
            client,
            indicators,
        } = await mountAt(host, {});

        indicators()[0]?.vm.$emit('update:sort', [{ key: 'orr', direction: 'asc' }]);
        indicators()[1]?.vm.$emit('update:sort', [{ key: 'dcr', direction: 'desc' }]);
        await flushPromises();

        expect(router.currentRoute.value.query).toEqual({
            therapyResponseSort: 'orr',
            coarseTherapyResponseSort: '-dcr',
        });
        expect(client.requests).toHaveLength(4);
    });
});

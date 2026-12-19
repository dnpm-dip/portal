import { enableAutoUnmount, flushPromises } from '@vue/test-utils';
import {
    afterEach,
    describe,
    expect,
    it,
} from 'vitest';
import type { QuerySummaryDemographics } from '@dnpm-dip/http-kit';
import { useQueryFilterStore } from '@dnpm-dip/vue';
import { mountComponent } from '@dnpm-dip/vue/testing';
import type { FakeHandler } from '@dnpm-dip/http-kit/testing';
import MQuerySummaryDemographics from '../../../src/runtime/components/core/query-summary/MQuerySummaryDemographics.vue';
import { MTBAPIClient, provideHTTPClient } from '../../../src/runtime/core/http-client';
import { QueryFilterURLKey } from '../../../src/runtime/constants';

enableAutoUnmount(afterEach);

function demographics(count: number) : QuerySummaryDemographics {
    return {
        siteDistribution: {
            total: count,
            elements: [{ key: { code: 'site-a', display: 'Standort A' }, value: { count, percent: 100 } }],
        },
        genderDistribution: {
            total: count,
            elements: [{ key: { code: 'female', display: 'Weiblich' }, value: { count, percent: 100 } }],
        },
        ageDistribution: {
            total: count,
            elements: [{ key: { min: 40, max: 49 }, value: { count, percent: 100 } }],
        },
    };
}

async function mountSummary(handler: FakeHandler) {
    let store : ReturnType<typeof useQueryFilterStore>;
    const mounted = mountComponent(MQuerySummaryDemographics, { queryId: 'q-1' }, { 'GET /mtb/queries/:id/demographics': handler }, {
        onApp: (app, client) => {
            provideHTTPClient(new MTBAPIClient(client), app);
            store = app.runWithContext(() => useQueryFilterStore());
        },
    });

    await flushPromises();

    return {
        ...mounted,
        store: store!,
    };
}

describe('MQuerySummaryDemographics', () => {
    it('should load the demographics with the committed filters', async () => {
        const { client, store } = await mountSummary(() => demographics(4));

        expect(client.requests).toHaveLength(1);
        expect(client.requests[0]?.url).toContain('/mtb/queries/q-1/demographics');
        expect(client.requests[0]?.url).not.toContain('?');

        store.setItems(QueryFilterURLKey.COHORT_CODE, [{ code: 'msk-chord-2024' }]);
        store.commit();
        await flushPromises();

        expect(client.requests).toHaveLength(2);
        expect(decodeURIComponent(client.requests[1]?.url ?? '')).toContain('cohort[code]=msk-chord-2024');
    });

    it('should show the last committed filter when filters are committed while a request is pending', async () => {
        const tmbRequest = Promise.withResolvers<QuerySummaryDemographics>();
        const {
            wrapper, 
            client, 
            store, 
        } = await mountSummary((request) => {
            const url = decodeURIComponent(request.url);

            if (url.includes('cohort[code]=tmb-mskcc-2018')) {
                return tmbRequest.promise;
            }

            return url.includes('cohort[code]=msk-chord-2024') ? demographics(120) : demographics(301);
        });

        store.setItems(QueryFilterURLKey.COHORT_CODE, [{ code: 'tmb-mskcc-2018' }]);
        store.commit();
        await flushPromises();
        store.setItems(QueryFilterURLKey.COHORT_CODE, [{ code: 'msk-chord-2024' }]);
        store.commit();
        await flushPromises();

        tmbRequest.resolve(demographics(30));
        await flushPromises();

        expect(client.requests).toHaveLength(3);
        expect(decodeURIComponent(client.requests[2]?.url ?? '')).toContain('cohort[code]=msk-chord-2024');
        expect(wrapper.findComponent({ name: 'DQuerySummaryDemographics' }).props('entity')).toEqual(demographics(120));
    });
});

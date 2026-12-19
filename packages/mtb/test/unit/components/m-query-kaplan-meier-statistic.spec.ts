import { enableAutoUnmount, flushPromises } from '@vue/test-utils';
import {
    afterEach,
    describe,
    expect,
    it,
} from 'vitest';
import {
    type KMSurvivalReport,
    QueryEventBusEventName,
    injectQueryEventBus,
    useQueryFilterStore,
} from '@dnpm-dip/vue';
import { mountComponent } from '@dnpm-dip/vue/testing';
import type { FakeHandler } from '@dnpm-dip/http-kit/testing';
import MQueryKaplanMeierStatistic from '../../../src/runtime/components/core/MQueryKaplanMeierStatistic.vue';
import { MTBAPIClient, provideHTTPClient } from '../../../src/runtime/core/http-client';
import { QueryFilterURLKey } from '../../../src/runtime/constants';

enableAutoUnmount(afterEach);

const report : KMSurvivalReport = {
    data: [],
    grouping: { code: 'none', display: 'Keine' },
    survivalType: { code: 'OS', display: 'Gesamtüberleben' },
};

function mountStatistic(handler: FakeHandler = () => report) {
    let store : ReturnType<typeof useQueryFilterStore>;
    let eventBus : ReturnType<typeof injectQueryEventBus>;
    const mounted = mountComponent(MQueryKaplanMeierStatistic, {
        queryId: 'q-1',
        type: 'OS',
        grouping: 'none',
    }, { 'GET /mtb/queries/:id/survival-statistics': handler }, {
        onApp: (app, client) => {
            provideHTTPClient(new MTBAPIClient(client), app);
            store = app.runWithContext(() => useQueryFilterStore());
            eventBus = injectQueryEventBus(app);
        },
    });

    return {
        ...mounted,
        store: store!,
        eventBus: eventBus!,
    };
}

const urls = (client: ReturnType<typeof mountStatistic>['client']) => client.requests.map((request) => decodeURIComponent(request.url));

describe('MQueryKaplanMeierStatistic', () => {
    it('should send the current filters with type and grouping', async () => {
        const { client, store } = mountStatistic();

        store.setItems(QueryFilterURLKey.COHORT_CODE, [{ code: 'msk-impact-2017' }]);
        await flushPromises();

        expect(client.requests).toHaveLength(1);
        expect(urls(client)[0]).toContain('/mtb/queries/q-1/survival-statistics?type=OS&grouping=none&cohort[code]=msk-impact-2017');
    });

    it('should reload with the committed filters', async () => {
        const { client, store } = mountStatistic();

        await flushPromises();
        expect(urls(client)[0]).not.toContain('cohort[code]');

        store.setItems(QueryFilterURLKey.COHORT_CODE, [{ code: 'msk-chord-2024' }]);
        store.setItems(QueryFilterURLKey.DIAGNOSIS_CODE, [{ code: 'C50' }]);
        store.commit();
        await flushPromises();

        expect(client.requests).toHaveLength(2);
        expect(urls(client)[1]).toContain('cohort[code]=msk-chord-2024');
        expect(urls(client)[1]).toContain('diagnosis[code]=C50');
    });

    it('should not reload for uncommitted filter changes', async () => {
        const { client, store } = mountStatistic();

        await flushPromises();
        store.setItems(QueryFilterURLKey.COHORT_CODE, [{ code: 'msk-chord-2024' }]);
        await flushPromises();

        expect(client.requests).toHaveLength(1);
    });

    it('should run one more request when filters are committed while a request is pending', async () => {
        const { promise, resolve } = Promise.withResolvers<KMSurvivalReport>();
        let calls = 0;
        const {
            client, 
            store, 
            eventBus, 
        } = mountStatistic(() => (++calls === 1 ? promise : report));

        await flushPromises();
        store.setItems(QueryFilterURLKey.COHORT_CODE, [{ code: 'genie-bpc-2024' }]);
        store.commit();
        eventBus.emit(QueryEventBusEventName.FILTERS_COMMITED);
        await flushPromises();
        expect(client.requests).toHaveLength(1);

        resolve(report);
        await flushPromises();

        expect(client.requests).toHaveLength(2);
        expect(urls(client)[1]).toContain('cohort[code]=genie-bpc-2024');
    });
});

import * as authup from '@authup/client-web-kit';
import { mountComponent } from '@dnpm-dip/vue/testing';
import {
    DPatientDirectory,
    PageMetaKey,
    usePatientDirectoryStore,
    useQueryFilterStore,
} from '@dnpm-dip/vue';
import type { PatientDirectoryEntry, QueryBase } from '@dnpm-dip/http-kit';
import { provideToastManager } from '@vuecs/overlays';
import { enableAutoUnmount, flushPromises } from '@vue/test-utils';
import { createMemoryHistory, createRouter } from 'vue-router';
import { ref } from 'vue';
import { 
    afterEach, 
    expect, 
    it, 
    vi, 
} from 'vitest';
import Page from '../../../src/runtime/pages/patients/index.vue';
import { RDHTTPClient, provideHTTPClient } from '../../../src/runtime/core/http-client';
import { QueryURLFilterKey } from '../../../src/runtime/constants';
import { definePageMeta, navigateTo } from '../../utils/nuxt';
import config from '@similarity-fixtures/rd-config.json';

vi.mock('@authup/client-web-kit', async (importOriginal) => ({
    ...await importOriginal<typeof authup>(),
    usePermissionCheckState: vi.fn(),
}));

enableAutoUnmount(afterEach);
afterEach(() => vi.restoreAllMocks());

const session : QueryBase = {
    id: 'directory',
    mode: { code: 'local' },
    submittedAt: new Date().toISOString(),
    expiresAfter: 600,
    lastUpdate: new Date().toISOString(),
    peers: [],
    querier: 'tester',
};
const entry : PatientDirectoryEntry = {
    id: 'PSN/A',
    age: { value: 54, unit: 'Years' },
    gender: { code: 'female', display: 'Weiblich' },
    vitalStatus: { code: 'alive', display: 'Lebend' },
    managingSite: { code: 'own' },
};

async function setup(directory: boolean, record: boolean, settled = ref(true), summary = record) {
    const permission = vi.mocked(authup.usePermissionCheckState)
        .mockImplementation((ctx) => {
            const allowed : Record<string, boolean> = {
                rd_patient_directory_read: directory,
                rd_patient_record_read: record,
                rd_result_summary_read: summary,
            };

            return { allowed: ref(allowed[ctx.name as string] ?? false), settled };
        });
    const router = createRouter({
        history: createMemoryHistory(),
        routes: [{ path: '/:pathMatch(.*)*', component: { render: () => null } }],
    });

    await router.push('/rd/patients?page=2&sort=-age');

    const mounted = mountComponent(Page, {}, {
        'POST /rd/queries': () => session,
        'GET /rd/queries/directory': () => session,
        'GET /rd/queries/directory/patient-directory': () => ({
            size: 100,
            entries: [entry],
        }),
        'GET /rd/similarity/config': () => config,
        'GET /rd/sites': () => ({ local: { code: 'own' }, others: [] }),
    }, {
        onApp: (app, client) => {
            provideToastManager(undefined, app);
            app.use(router);
            app.component('NuxtLink', (props: { to: string }, { slots }: { slots: Record<string, () => unknown> }) => slots.default?.());
            provideHTTPClient(new RDHTTPClient(client), app);
        },
    });

    await flushPromises();

    return { ...mounted, permission };
}

it.each([[false, true], [true, false], [false, false]])('denies access without both permissions (%s, %s) without requests', async (directory, record) => {
    const {
        wrapper, 
        client, 
        permission, 
    } = await setup(directory, record);

    expect(wrapper.get('h1').text()).toBe('Eigene Fälle');
    expect(wrapper.text()).toContain('Seltene Erkrankungen · eigener Standort');
    expect(wrapper.text()).toContain('Keine Berechtigung für „Eigene Fälle“');
    expect(client.requests).toHaveLength(0);
    expect(permission.mock.calls.map(([ctx]) => ctx.name)).toEqual([
        'rd_patient_directory_read', 
        'rd_patient_record_read',
        'rd_result_summary_read',
    ]);
    expect(wrapper.text()).not.toContain('Nach Kohorte auswerten');
    expect(definePageMeta).toHaveBeenLastCalledWith({
        [PageMetaKey.NAVIGATION_TOP_ID]: 'rd',
        [PageMetaKey.NAVIGATION_SIDE_ID]: 'rd-patients',
        [PageMetaKey.REQUIRED_LOGGED_IN]: true,
    });
});

it('waits for permission settlement without showing denial or loading data', async () => {
    const settled = ref(false);
    const {
        wrapper, 
        client, 
        pinia, 
    } = await setup(true, true, settled);

    expect(wrapper.findComponent(DPatientDirectory).exists()).toBe(false);
    expect(wrapper.text()).not.toContain('Keine Berechtigung');
    expect(client.requests).toHaveLength(0);
    settled.value = true;
    await flushPromises();
    expect(wrapper.findComponent(DPatientDirectory).exists()).toBe(true);
    expect(client.requests.some((request) => request.method === 'POST')).toBe(true);
    usePatientDirectoryStore(pinia).reset();
});

it('loads the shared directory and supplies similarity actions with its return destination', async () => {
    const {
        wrapper, 
        client, 
        pinia, 
    } = await setup(true, true);

    expect(wrapper.findComponent(DPatientDirectory).exists()).toBe(true);
    expect(client.requests.some((request) => request.method === 'POST' && request.url.endsWith('/rd/queries'))).toBe(true);

    const { DSimilarityEntryButton } = await import('@dnpm-dip/vue');
    const button = wrapper.getComponent(DSimilarityEntryButton);

    expect(button.props()).toMatchObject({
        useCase: 'RD',
        to: '/rd/similarity/PSN%2FA',
        returnTo: '/rd/patients?page=2&sort=-age&days=all&unsolved=1',
        size: 'sm',
        managingSite: { code: 'own' },
    });
    usePatientDirectoryStore(pinia).reset();
});

it('opens all local patients of the directory session in the query view, where the cohort filter lives', async () => {
    navigateTo.mockReset();

    const {
        wrapper,
        client,
        pinia,
    } = await setup(true, true);
    const filterStore = useQueryFilterStore(pinia, wrapper.vm.$.appContext.app);

    filterStore.setItems(QueryURLFilterKey.DIAGNOSIS_CATEGORY, [{ code: 'ORPHA:558' }]);

    const button = wrapper.findAll('button').find((node) => node.text().includes('Nach Kohorte auswerten'))!;

    await button.trigger('click');
    await flushPromises();

    expect(client.requests.some((request) => request.method === 'GET' && request.url.endsWith('/rd/queries/directory'))).toBe(true);
    expect(navigateTo).toHaveBeenCalledExactlyOnceWith({ path: '/rd/query/directory/summary' });
    expect(filterStore.buildURLRecord()).toEqual({});
    usePatientDirectoryStore(pinia).reset();
});

it('offers no cohort evaluation without the result summary permission', async () => {
    const { wrapper, pinia } = await setup(true, true, ref(true), false);

    expect(wrapper.findComponent(DPatientDirectory).exists()).toBe(true);
    expect(wrapper.text()).not.toContain('Nach Kohorte auswerten');
    usePatientDirectoryStore(pinia).reset();
});

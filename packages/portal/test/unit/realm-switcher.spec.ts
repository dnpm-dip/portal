// @vitest-environment happy-dom
import { injectStore, install as installAuthup } from '@authup/client-web-kit';
import type { Realm } from '@authup/core-kit';
import { createFakeClient } from '@authup/core-http-kit/testing';
import { flushPromises, mount } from '@vue/test-utils';
import vuecs from '@vuecs/core';
import { createPinia } from 'pinia';
import {
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from 'vitest';
import RealmSwitcher from '../../components/realm-switcher.vue';
import { readRecentRealms } from '../../core/recent-realms';

const { navigateTo, route } = vi.hoisted(() => ({ navigateTo: vi.fn(), route: { path: '/admin/users' } }));

vi.mock('nuxt/app', async () => {
    const vue = await import('vue');

    return {
        ...vue,
        defineNuxtComponent: vue.defineComponent,
        navigateTo,
        useRoute: () => route,
    };
});
vi.mock('../../core', async () => ({
    ...await import('../../core/recent-realms'),
    ...await import('../../core/managed-realm'),
}));

const own = { id: 'own', name: 'own' } as Realm;
const site = {
    id: 'site', 
    name: 'site', 
    displayName: 'Standort', 
} as Realm;

async function mountSwitcher(readable = [own, site], handler?: () => never) {
    const pinia = createPinia();
    const wrapper = mount(RealmSwitcher, {
        global: {
            stubs: { VCIcon: true, teleport: true },
            plugins: [
                pinia,
                [vuecs, {}],
                [{ install: installAuthup }, {
                    baseURL: 'http://authup.fake.test',
                    httpClient: createFakeClient({ handlers: { 'GET /realms': handler ?? (() => ({ data: readable, meta: { total: readable.length } })) } }),
                    pinia,
                    isServer: true,
                    cookieGet: () => undefined,
                    cookieSet: () => undefined,
                    cookieUnset: () => undefined,
                }],
            ],
        },
    });
    const store = wrapper.vm.$.appContext.app.runWithContext(() => injectStore());

    vi.spyOn(store.permissionEvaluator, 'preEvaluate').mockResolvedValue(undefined);
    vi.spyOn(store.permissionEvaluator, 'preEvaluateOneOf').mockResolvedValue(undefined);
    store.setUser({ id: 'user', name: 'admin' } as never);
    store.setRealmManagement(own);
    store.permissionRevision += 1;
    await flushPromises();

    return { wrapper, store };
}

describe('realm switcher', () => {
    beforeEach(() => {
        localStorage.clear();
        navigateTo.mockClear();
        route.path = '/admin/users';
    });

    it('is a plain label when a single realm is readable', async () => {
        const { wrapper } = await mountSwitcher([own]);

        expect(wrapper.text()).toContain('own');
        expect(wrapper.find('button').exists()).toBe(false);
    });

    it('stays reachable when the realms could not be read', async () => {
        const { wrapper } = await mountSwitcher([own], () => {
            throw new Error('offline');
        });

        expect(wrapper.find('button').text()).toContain('Wechseln');
    });

    it('switches the managed realm and remembers both', async () => {
        const { wrapper, store } = await mountSwitcher();

        expect(wrapper.find('button').text()).toContain('Wechseln');

        wrapper.vm.select(site);
        await flushPromises();

        expect(store.realmManagementId).toBe('site');
        expect(wrapper.text()).toContain('Standort');
        expect(readRecentRealms('user')).toEqual(['site', 'own']);
    });

    it.each([
        ['/admin/users/id', '/admin/users'],
        ['/admin/identity-providers/id/roles', '/admin/identity-providers'],
    ])('leaves the record page %s, which shows the previous realm', async (path, list) => {
        route.path = path;

        const { wrapper } = await mountSwitcher();

        wrapper.vm.select(site);

        expect(navigateTo).toHaveBeenCalledExactlyOnceWith(list);
    });

    it.each(['/admin', '/admin/users', '/admin/users/add'])('stays on %s', async (path) => {
        route.path = path;

        const { wrapper } = await mountSwitcher();

        wrapper.vm.select(site);

        expect(navigateTo).not.toHaveBeenCalled();
    });
});

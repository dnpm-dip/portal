import {
    AClientForm,
    AIdentityProviderForm,
    ARoleForm,
    AUserForm,
} from '@authup/client-web-components';
import { HTTPClientSymbol, injectStore } from '@authup/client-web-kit';
import type { IClient } from '@authup/core-http-kit';
import { createFakeClient } from '@authup/core-http-kit/testing';
import { mountComponent } from '@dnpm-dip/vue/testing';
import { flushPromises } from '@vue/test-utils';
import type { Component } from 'vue';
import {
    describe,
    expect,
    it,
    vi,
} from 'vitest';
import ClientAdd from '../../../src/runtime/pages/clients/index/add.vue';
import IdentityProviderAdd from '../../../src/runtime/pages/identity-providers/index/add.vue';
import RoleAdd from '../../../src/runtime/pages/roles/index/add.vue';
import UserAdd from '../../../src/runtime/pages/users/index/add.vue';

vi.mock('nuxt/app', async () => {
    const vue = await import('vue');

    return {
        ...vue,
        defineNuxtComponent: vue.defineComponent,
        definePageMeta: () => undefined,
        navigateTo: vi.fn(),
    };
});

const own = { id: '9c17901b-d778-4dca-af03-de419602c874', name: 'own' };
const site = { id: '725c947c-dc30-43cc-a79d-d1e5c4aad604', name: 'site' };

async function mountPage(page: Component) {
    const client = createFakeClient({ handlers: { '*': () => ({ data: { id: 'created' }, meta: {} }) } });
    const { wrapper } = mountComponent(page, {}, {}, { onApp: (app) => app.provide(HTTPClientSymbol, client) });
    const store = wrapper.vm.$.appContext.app.runWithContext(() => injectStore());

    store.setRealmManagement(own as never);
    await flushPromises();

    return {
        client, 
        store, 
        wrapper, 
    };
}

describe('admin create pages', () => {
    it.each([
        ['client', ClientAdd, AClientForm],
        ['identity provider', IdentityProviderAdd, AIdentityProviderForm],
        ['role', RoleAdd, ARoleForm],
        ['user', UserAdd, AUserForm],
    ])('starts the %s form again for another managed realm', async (_name, page, form) => {
        const { store, wrapper } = await mountPage(page);
        const before = wrapper.getComponent(form as Component).vm;

        store.setRealmManagement(site as never);
        await flushPromises();

        const after = wrapper.getComponent(form as Component);

        expect(after.vm).not.toBe(before);
        expect(after.props('realmId')).toBe(site.id);
    });

    it('creates a client in the managed realm', async () => {
        const {
            client, 
            store, 
            wrapper, 
        } = await mountPage(ClientAdd);

        store.setRealmManagement(site as never);
        await flushPromises();
        await wrapper.getComponent(AClientForm).vm.submit();

        const request = client.requests.find((entry) => entry.method === 'POST');

        expect(request?.url).toContain('clients');
        expect(request?.body).toMatchObject({ realmId: site.id });
    });

    it('creates an identity provider in the managed realm', async () => {
        const {
            client, 
            store, 
            wrapper, 
        } = await mountPage(IdentityProviderAdd);

        store.setRealmManagement(site as never);
        await flushPromises();

        const { provides } = wrapper.getComponent(AIdentityProviderForm).vm.$ as unknown as { provides: Record<symbol, IClient> };

        await provides[HTTPClientSymbol]!.identityProvider.create({ name: 'ldap' });

        const request = client.requests.find((entry) => entry.method === 'POST');

        expect(request?.url).toContain('identity-providers');
        expect(request?.body).toMatchObject({ name: 'ldap', realmId: site.id });
    });
});

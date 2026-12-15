import { flushPromises } from '@vue/test-utils';
import { injectStore } from '@authup/client-web-kit';
import { mountComponent } from '@dnpm-dip/vue/testing';
import {
    describe,
    expect,
    it,
    vi,
} from 'vitest';
import { createMemoryHistory, createRouter } from 'vue-router';
import ARecordNav from '../../../src/runtime/components/ARecordNav.vue';

const views = [
    {
        name: 'Rollen', 
        path: 'access/roles', 
        permissions: ['role', 'role_delete'], 
    },
    {
        name: 'Berechtigungen', 
        path: 'access/permissions', 
        permissions: ['permission'], 
    },
    {
        name: 'Sitzungen', 
        path: 'security/sessions', 
        permissions: ['session'], 
    },
    {
        name: 'Aktivität', 
        path: 'activity', 
        permissions: ['event'], 
    },
];

async function mountNav(path: string, granted: string[]) {
    const router = createRouter({
        history: createMemoryHistory(),
        routes: [{ path: '/:path(.*)*', component: { render: () => null } }],
    });

    await router.push(path);

    const { wrapper } = mountComponent(ARecordNav, {
        overviewUrl: '/admin/users',
        entityId: 'id',
        views,
    }, {}, { onApp: (app) => app.use(router) });
    const store = wrapper.vm.$.appContext.app.runWithContext(() => injectStore());

    for (const method of ['preEvaluate', 'preEvaluateOneOf'] as const) {
        vi.spyOn(store.permissionEvaluator, method).mockImplementation(async (ctx) => {
            const match = [ctx.name].flat().find((name) => granted.includes(name));

            if (!match) {
                throw new Error('Denied');
            }
        });
    }

    store.permissionRevision += 1;
    await flushPromises();

    const { vm } = wrapper as unknown as { vm: { items: { name: string, url: string }[], siblings: { name: string }[] } };

    return {
        tabs: vm.items.slice(1).map((item) => [item.name, item.url]),
        siblings: vm.siblings.map((item) => item.name),
        current: wrapper.findAll('[aria-current="page"]').map((el) => el.text()),
    };
}

describe('ARecordNav', () => {
    it('groups the views and opens each group on its first one', async () => {
        const { tabs, siblings } = await mountNav('/admin/users/id', ['role', 'permission', 'session', 'event']);

        expect(tabs).toEqual([
            ['Überblick', '/admin/users/id'],
            ['Zugriff', '/admin/users/id/access/roles'],
            ['Sicherheit', '/admin/users/id/security/sessions'],
            ['Aktivität', '/admin/users/id/activity'],
        ]);
        expect(siblings).toEqual([]);
    });

    it('offers the views of the open group', async () => {
        const { siblings, current } = await mountNav('/admin/users/id/access/permissions', ['role', 'permission', 'session']);

        expect(siblings).toEqual(['Rollen', 'Berechtigungen']);
        expect(current).toContain('Berechtigungen');
    });

    it('leaves out what the user may not see', async () => {
        const { tabs, siblings } = await mountNav('/admin/users/id/access/permissions', ['permission']);

        expect(tabs).toEqual([
            ['Überblick', '/admin/users/id'],
            ['Zugriff', '/admin/users/id/access/permissions'],
        ]);
        expect(siblings).toEqual([]);
    });

    it('shows a view for any one of its permissions', async () => {
        const { tabs } = await mountNav('/admin/users/id', ['role_delete']);

        expect(tabs.map(([name]) => name)).toEqual(['Überblick', 'Zugriff']);
    });
});

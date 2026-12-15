import {
    describe,
    expect,
    it,
} from 'vitest';
import { createMemoryHistory, createRouter } from 'vue-router';
import { flushPromises } from '@vue/test-utils';
import { mountComponent } from '@dnpm-dip/vue/testing';
import { AContentAction } from '@authup/client-web-components';
import ASectionHeader from '../../../src/runtime/components/ASectionHeader.vue';

async function mountHeader(path: string) {
    const router = createRouter({
        history: createMemoryHistory(),
        routes: [{ path: '/:rest(.*)*', component: { template: '<div />' } }],
    });

    await router.push(path);

    const { wrapper } = mountComponent(ASectionHeader, {
        icon: 'fa6-solid:cube',
        overviewUrl: '/admin/clients',
        addUrl: '/admin/clients/add',
    }, {}, { onApp: (app) => app.use(router) });

    await flushPromises();

    const go = async (to: string) => {
        await router.push(to);
        await flushPromises();
    };

    return { go, action: () => wrapper.getComponent(AContentAction) };
}

describe('ASectionHeader', () => {
    it('leads back to the list as it was left', async () => {
        const { go, action } = await mountHeader('/admin/clients');

        await go('/admin/clients?name=service&page=2');
        expect(action().vm.mode).toBe('add');

        await go('/admin/clients/add');
        expect(action().vm.mode).toBe('back');
        expect(action().props('overviewUrl')).toBe('/admin/clients?name=service&page=2');
    });

    it('leads to the plain list when the form was opened directly', async () => {
        const { action } = await mountHeader('/admin/clients/add');

        expect(action().props('overviewUrl')).toBe('/admin/clients');
    });
});

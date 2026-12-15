import { AUserPasswordForm } from '@authup/client-web-components';
import { mountComponent } from '@dnpm-dip/vue/testing';
import { VCModal } from '@vuecs/overlays';
import { flushPromises } from '@vue/test-utils';
import {
    describe,
    expect,
    it,
    vi,
} from 'vitest';
import UserPage from '../../../src/runtime/pages/users/[id]/index.vue';

vi.mock('nuxt/app', async () => {
    const vue = await import('vue');

    return {
        ...vue,
        defineNuxtComponent: vue.defineComponent,
        definePageMeta: () => undefined,
    };
});

async function mountDialog() {
    const { wrapper } = mountComponent({
        components: { UserPage },
        template: '<Suspense><UserPage :entity="entity" /></Suspense>',
        setup: () => ({
            entity: {
                id: 'user', 
                name: 'user', 
                realmId: 'own', 
            }, 
        }),
    });

    await flushPromises();

    const page = wrapper.getComponent(UserPage);
    const dialog = page.getComponent(VCModal);

    dialog.vm.$emit('update:open', true);
    await flushPromises();

    return { page, dialog };
}

describe('user password dialog', () => {
    it('stays open while the change is being saved', async () => {
        const { page, dialog } = await mountDialog();
        const form = page.getComponent(AUserPasswordForm);

        (form.vm as unknown as { busy: boolean }).busy = true;
        dialog.vm.$emit('update:open', false);
        await flushPromises();

        expect(dialog.props('open')).toBe(true);

        (form.vm as unknown as { busy: boolean }).busy = false;
        dialog.vm.$emit('update:open', false);
        await flushPromises();

        expect(dialog.props('open')).toBe(false);
    });

    it('closes and reads the sessions again after a change', async () => {
        const { page, dialog } = await mountDialog();
        const sessions = () => page.findAllComponents({ name: 'ARecordSummary' })
            .find((entry) => entry.props('label') === 'Sitzungen')!.vm;
        const before = sessions();

        page.getComponent(AUserPasswordForm).vm.$emit('updated', { id: 'user' });
        await flushPromises();

        expect(dialog.props('open')).toBe(false);
        expect(sessions()).not.toBe(before);
    });
});

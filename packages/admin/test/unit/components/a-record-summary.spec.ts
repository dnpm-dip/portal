import { injectStore } from '@authup/client-web-kit';
import { flushPromises } from '@vue/test-utils';
import {
    describe,
    expect,
    it,
    vi,
} from 'vitest';
import ARecordSummary from '../../../src/runtime/components/ARecordSummary.vue';
import { mountModuleComponent } from '../../utils';

async function mountSummary(load: () => Promise<unknown>, allowed = true) {
    const spy = vi.fn(load);
    const { wrapper } = mountModuleComponent(ARecordSummary, {
        label: 'Rollen',
        entityId: 'user-1',
        load: spy,
        permissions: ['user_role_read'],
    });
    const store = wrapper.vm.$.appContext.app.runWithContext(() => injectStore());

    for (const method of ['preEvaluate', 'preEvaluateOneOf'] as const) {
        const evaluate = vi.spyOn(store.permissionEvaluator, method);

        if (allowed) {
            evaluate.mockResolvedValue(undefined);
        } else {
            evaluate.mockRejectedValue(new Error('Denied'));
        }
    }

    store.permissionRevision += 1;
    await flushPromises();

    return { wrapper, spy };
}

describe('ARecordSummary', () => {
    it('shows the total and the first rows of the record', async () => {
        const { wrapper, spy } = await mountSummary(async () => ({
            total: 7,
            items: [{ id: '1', label: 'admin' }, { id: '2', label: 'guest' }],
        }));

        expect(spy).toHaveBeenCalledOnce();
        expect(spy.mock.calls[0]).toContain('user-1');
        expect(wrapper.text()).toContain('Rollen');
        expect(wrapper.text()).toContain('7');
        expect(wrapper.text()).toContain('admin, guest');
    });

    it('claims no total when reading fails', async () => {
        const { wrapper } = await mountSummary(() => Promise.reject(new Error('boom')));

        expect(wrapper.text()).toContain('Rollen');
        expect(wrapper.text()).not.toMatch(/\d/);
    });

    it('neither renders nor reads without the permission', async () => {
        const { wrapper, spy } = await mountSummary(async () => ({ total: 7, items: [] }), false);

        expect(spy).not.toHaveBeenCalled();
        expect(wrapper.text()).toBe('');
    });

    it('keeps the newer total when an older read answers last', async () => {
        const answers: ((total: number) => void)[] = [];
        const { wrapper } = await mountSummary(() => new Promise((resolve) => {
            answers.push((total) => resolve({ total, items: [] }));
        }));
        const { read } = (wrapper.vm as unknown as { read: () => Promise<void> });

        void read();
        answers[1]!(3);
        await flushPromises();
        answers[0]!(8);
        await flushPromises();

        expect(wrapper.text()).toContain('3');
        expect(wrapper.text()).not.toContain('8');
    });
});

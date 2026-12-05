import { enableAutoUnmount } from '@vue/test-utils';
import {
    afterEach,
    describe,
    expect,
    it,
} from 'vitest';
import DSimilarityLabel from '../../../src/components/core/similarity/DSimilarityLabel.vue';
import { mountComponent } from '../../../src/testing';
import { cases } from './helpers';

enableAutoUnmount(afterEach);

describe('DSimilarityLabel', () => {
    it('should show the descriptor label and a placeholder when absent', async () => {
        const label = cases[0].descriptor.labels[0];
        const { wrapper } = mountComponent(DSimilarityLabel, { label });

        expect(wrapper.text()).toBe(`${label.symbol ? `${label.symbol} ` : ''}${label.text}`);
        await wrapper.setProps({ label: undefined });
        expect(wrapper.text()).toBe('–');
    });
});

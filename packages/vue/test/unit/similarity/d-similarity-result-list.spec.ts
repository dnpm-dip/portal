import { enableAutoUnmount, flushPromises } from '@vue/test-utils';
import {
    afterEach,
    describe,
    expect,
    it,
    vi,
} from 'vitest';

import { mountComponent } from '../../../src/testing';

import {
    cases,
} from './helpers';

import DSimilarityResultList from '../../../src/components/core/similarity/DSimilarityResultList.vue';

afterEach(async () => {
    await flushPromises();
    vi.useRealTimers();
    vi.restoreAllMocks();
    document.body.replaceChildren();
});
enableAutoUnmount(afterEach);

describe('DSimilarityResultList', () => {
    const sample = cases[0];

    it('should insert one threshold divider for LABEL and none for SCORE', async () => {
        const { descriptor } = sample;
        const high = descriptor.labels.find((l) => l.rank >= descriptor.hitMinRank)!;
        const low = descriptor.labels.find((l) => l.rank < descriptor.hitMinRank)!;
        const rows = [high, low, low].map((l, index) => ({
            ...sample.result.results[0],
            patientId: String(index),
            label: l.id,
        }));
        const { wrapper } = mountComponent(DSimilarityResultList, {
            descriptor,
            rows,
            sortMode: 'LABEL',
        });

        await flushPromises();

        expect(wrapper.findAll('p').filter((p) => p.text().startsWith('Weitere Fälle'))).toHaveLength(1);
        await wrapper.setProps({ sortMode: 'SCORE' });
        expect(wrapper.text()).not.toContain('Weitere Fälle');
        wrapper.unmount();
    });
});

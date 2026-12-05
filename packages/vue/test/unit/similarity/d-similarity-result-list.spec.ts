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

    it('should name weight-off modalities once in the header and explain missing cells accessibly', async () => {
        const row = structuredClone(sample.result.results[0]);

        row.modalities[0].w = 0;
        row.modalities[0].step = 0;
        row.modalities[1].w = 1;
        row.modalities[1].step = 1;
        row.modalities[1].assessable = false;

        const { wrapper } = mountComponent(DSimilarityResultList, { descriptor: sample.descriptor, rows: [row] });

        await flushPromises();

        const off = sample.descriptor.modalities[0].label;
        const missing = sample.descriptor.modalities[1].label;

        expect(wrapper.text()).toContain(`nicht gewichtet: ${off}`);
        expect(wrapper.get('article').text()).not.toContain(`${off}:`);
        expect(wrapper.get('article').text()).toContain(`${missing}: nicht vergleichbar`);
    });

    it('should group each label change and mark the first group below the threshold', async () => {
        const { descriptor } = sample;
        const high = descriptor.labels.find((l) => l.rank >= descriptor.hitMinRank)!;
        const low = descriptor.labels.find((l) => l.rank < descriptor.hitMinRank)!;
        const rows = [high, low, low, high, low].map((l, index) => ({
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

        expect(wrapper.findAll('h3').filter((p) => p.text().includes('Weitere Fälle'))).toHaveLength(1);
        expect(wrapper.findAll('h3')).toHaveLength(3);
        await wrapper.setProps({ sortMode: 'SCORE' });
        expect(wrapper.findAll('h3')).toHaveLength(0);
        expect(wrapper.text()).not.toContain('Weitere Fälle');
        wrapper.unmount();
    });
});

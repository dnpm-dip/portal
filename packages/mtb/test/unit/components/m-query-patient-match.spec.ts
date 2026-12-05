import { describe, expect, it } from 'vitest';
import { flushPromises } from '@vue/test-utils';
import { fakeResponse } from '@dnpm-dip/http-kit/testing';
import { DSimilarityEntryButton } from '@dnpm-dip/vue';
import { VCButton } from '@vuecs/button';
import MQueryPatientMatch from '../../../src/runtime/components/core/query-patient/MQueryPatientMatch.vue';
import { mountModuleComponent } from '../../utils';
import config from '../../fixtures/similarity/mtb-config.json';

describe('MQueryPatientMatch', () => {
    it('should use the compact button size for an available similarity entry', async () => {
        const { wrapper } = mountModuleComponent(MQueryPatientMatch, {
            entity: {
                id: 'P',
                gender: { code: 'female', display: 'Weiblich' },
                age: { value: 42, unit: 'years' },
                vitalStatus: { code: 'alive', display: 'Lebend' },
            },
            queryId: 'q-1',
        }, { 'GET /mtb/similarity/config': () => config });

        await flushPromises();
        expect(wrapper.getComponent(DSimilarityEntryButton).getComponent(VCButton).props('size')).toBe('xs');
        wrapper.unmount();
    });
    it('should hide the similarity entry when config is 404', async () => {
        const { wrapper, client } = mountModuleComponent(MQueryPatientMatch, {
            entity: {
                id: 'P',
                gender: { code: 'female', display: 'Weiblich' },
                age: { value: 42, unit: 'years' },
                vitalStatus: { code: 'alive', display: 'Lebend' },
            },
            queryId: 'q-1',
        }, { 'GET /mtb/similarity/config': () => fakeResponse(404) });

        await flushPromises();
        expect(wrapper.text()).not.toContain('Ähnliche Patienten');
        expect(client.requests.filter((request) => request.url.endsWith('/similarity/config'))).toHaveLength(1);
        wrapper.unmount();
    });
});

import {
    afterEach,
    describe,
    expect,
    it,
} from 'vitest';
import { enableAutoUnmount, flushPromises } from '@vue/test-utils';
import { Suspense, defineComponent, h } from 'vue';
import { DSimilarityEntryButton } from '@dnpm-dip/vue';
import { VCButton } from '@vuecs/button';
import { fakeResponse } from '@dnpm-dip/http-kit/testing';
import MQueryPatientMatch from '../../../src/runtime/components/core/query-patient/MQueryPatientMatch.vue';
import PatientPage from '../../../src/runtime/pages/query/[id]/patients/[patientId].vue';
import { mountModuleComponent } from '../../utils';
import config from '@similarity-fixtures/mtb-config.json';

enableAutoUnmount(afterEach);

const patient = {
    id: 'MTB-Q1',
    gender: { code: 'female', display: 'Weiblich' },
    age: { value: 62, unit: 'years' },
    vitalStatus: { code: 'alive', display: 'Lebend' },
};

describe.each(['match row', 'record header'])('G1.10 %s', (location) => {
    function mountEntry(managingSite?: { code: string, display: string } | null, status = 200) {
        const entity = { ...patient, managingSite };
        const component = location === 'match row' ? MQueryPatientMatch : defineComponent({ setup: () => () => h(Suspense, null, { default: () => h(PatientPage, { entity: { id: 'query-1' } as never }) }) });

        return mountModuleComponent(component, location === 'match row' ? { entity, queryId: 'query-1' } : {}, {
            'GET /mtb/similarity/config': () => (status === 200 ? config : fakeResponse(status)),
            'GET /mtb/sites': () => ({ local: { code: 'own', display: 'Eigener Standort' }, others: [] }),
            'GET /mtb/queries/query-1/patient-record/MTB-Q1': () => ({ patient: entity }),
        });
    }

    if (location === 'match row') {
        it('should use the compact button size for an available similarity entry', async () => {
            const { wrapper } = mountEntry();

            await flushPromises();
            expect(wrapper.getComponent(DSimilarityEntryButton).getComponent(VCButton).props('size')).toBe('xs');
        });
    }

    it.each([
        ['own site', { code: 'own', display: 'Eigener Standort' }, true],
        ['no site', undefined, true],
        ['null site', null, true],
        ['other site', { code: 'other', display: 'Anderer Standort' }, false],
    ] as const)('%s visibility is %s', async (_label, site, visible) => {
        const { wrapper, client } = mountEntry(site);

        await flushPromises();

        const link = wrapper.findAll('a[href]').find((node) => node.text() === 'Ähnliche Patienten');

        expect(!!link).toBe(visible);

        if (visible) {
            expect(link!.attributes('href')).toBe(`/mtb/similarity/MTB-Q1?from=${encodeURIComponent('/mtb/query/query-1/patients/MTB-Q1')}`);
        }

        expect(client.requests.some((request) => request.url.includes('/mtb/similarity/config'))).toBe(true);
    });

    it.each([403, 404])('hides the entry for config %s', async (status) => {
        const { wrapper } = mountEntry(undefined, status);

        await flushPromises();

        expect(wrapper.text()).not.toContain('Ähnliche Patienten');
    });
});

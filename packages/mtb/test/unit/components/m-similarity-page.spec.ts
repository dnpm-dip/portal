import {
    afterEach,
    describe,
    expect,
    it,
} from 'vitest';
import { enableAutoUnmount, flushPromises } from '@vue/test-utils';
import { PageMetaKey } from '@dnpm-dip/vue';
import { fakeResponse } from '@dnpm-dip/http-kit/testing';
import SimilarityPage from '../../../src/runtime/pages/similarity/[patientId].vue';
import MSimilarityPatientSummary from '../../../src/runtime/components/core/similarity/MSimilarityPatientSummary.vue';
import MSimilarityOverview from '../../../src/runtime/components/core/similarity/MSimilarityOverview.vue';
import { PermissionName } from '../../../src/runtime/domains';
import { mountModuleComponent } from '../../utils';
import { definePageMeta } from '../../utils/nuxt';
import config from '../../fixtures/similarity/mtb-config.json';
import view from '../../fixtures/similarity/mtb-index-patient.json';
import result from '../../fixtures/similarity/mtb-search-result.json';

enableAutoUnmount(afterEach);

describe('MTB similarity page', () => {
    it('renders the actual workspace with patient, row and overview slots', async () => {
        const { wrapper, client } = mountModuleComponent(SimilarityPage, {}, {
            'GET /mtb/similarity/config': () => config,
            'GET /mtb/similarity/patients/MTB-Q1': () => view,
            'POST /mtb/similarity/searches': () => result,
        });

        await flushPromises();

        expect(definePageMeta).toHaveBeenLastCalledWith({
            [PageMetaKey.NAVIGATION_TOP_ID]: 'mtb',
            [PageMetaKey.REQUIRED_LOGGED_IN]: true,
            [PageMetaKey.REQUIRED_PERMISSIONS]: [PermissionName.SIMILARITY_SEARCH],
        });
        expect(wrapper.findAllComponents(MSimilarityPatientSummary)).toHaveLength(result.results.length + 1);
        expect(wrapper.findComponent(MSimilarityOverview).find('dd').text()).toBe(String(result.overview.hits));
        expect(wrapper.text()).toContain(view.patient.mainDiagnosis.display);
        expect(client.requests.map((request) => new URL(request.url).pathname)).toEqual([
            '/mtb/similarity/config',
            '/mtb/similarity/patients/MTB-Q1',
            '/mtb/similarity/searches',
        ]);
        await wrapper.findAll('button').find((button) => button.text() === 'Vergleichen')!.trigger('click');
        expect(wrapper.find('[role="dialog"]').text()).toContain('Indexpatient');
        expect(wrapper.find('[role="dialog"]').findAllComponents(MSimilarityPatientSummary)).toHaveLength(2);
    });

    it.each([403, 404])('shows unavailable for config %s without loading a patient', async (status) => {
        const { wrapper, client } = mountModuleComponent(SimilarityPage, {}, { 'GET /mtb/similarity/config': () => fakeResponse(status) });

        await flushPromises();

        expect(wrapper.text()).toBe('Funktion nicht verfügbar');
        expect(client.requests).toHaveLength(1);
    });
});

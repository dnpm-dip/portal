import {
    afterEach,
    describe,
    expect,
    it,
} from 'vitest';
import { enableAutoUnmount, flushPromises } from '@vue/test-utils';
import type { DOMWrapper } from '@vue/test-utils';
import { Suspense, defineComponent, h } from 'vue';
import { fakeResponse } from '@dnpm-dip/http-kit/testing';
import { DFact } from '@dnpm-dip/vue';
import PatientPage from '../../../src/runtime/pages/query/[id]/patients/[patientId].vue';
import type { PatientRecord } from '../../../src/runtime/domains';
import config from '@similarity-fixtures/rd-config.json';
import { mountModuleComponent } from '../../utils';

enableAutoUnmount(afterEach);

/** The page declares `async setup()`: Nuxt renders it inside a Suspense boundary, @vue/test-utils does not. */
const PageHost = defineComponent({ setup: () => () => h(Suspense, null, { default: () => h(PatientPage, { entity: { id: 'q-1' } as never }) }) });

describe('RQueryPatientPage', () => {
    it.each([
        {
            site: 'site-a',
            status: 200,
            visible: true,
        },
        {
            site: undefined,
            status: 200,
            visible: true,
        },
        {
            site: 'site-b',
            status: 200,
            visible: false,
        },
        {
            site: 'site-a',
            status: 404,
            visible: false,
        },
        {
            site: 'site-a',
            status: 403,
            visible: false,
        },
    ])('should set entry visibility to $visible for site $site and config $status', async ({
        site,
        status,
        visible,
    }) => {
        const matchProps = {
            queryId: 'q-1',
            index: 0,
            entity: {
                id: 'RD-Q1',
                age: { value: 4, unit: 'Years' },
                gender: { code: 'female', display: 'Weiblich' },
                vitalStatus: { code: 'alive', display: 'Lebend' },
                managingSite: site ? { code: site } : undefined,
            },
        };
        const { wrapper } = mountModuleComponent(PageHost, {}, {
            'GET /rd/queries/:id/patient-record/:patientId': () => ({ patient: matchProps.entity }),
            'GET /rd/similarity/config': () => (status === 200 ? config : fakeResponse(status, {})),
            'GET /rd/sites': () => ({ local: { code: 'site-a' }, others: [] }),
        });

        await flushPromises();
        expect(wrapper.text().includes('Ähnliche Patienten')).toBe(visible);

        const back = wrapper.find('a[href="/rd/query/q-1/patients"]');

        expect(back.text()).toContain('Zu den Patienten');

        if (visible) {
            const link = wrapper.findAll('a[href]').find((node) => node.text() === 'Ähnliche Patienten');

            expect(link?.exists()).toBe(true);
            expect(link!.attributes('href')).toBe(`/rd/similarity/RD-Q1?from=${encodeURIComponent('/rd/query/q-1/patients/RD-Q1')}`);
        }

        wrapper.unmount();
    });

    it('shows the source cohort and all cohorts in the header', async () => {
        const { wrapper } = mountRecordPage(recordWithCohorts);

        await flushPromises();

        const cohorts = wrapper.get('main').get('[data-record-cohorts]');
        const [source, memberships] = cohorts.findAllComponents(DFact);

        expect(source!.props('label')).toBe('Quell-Kohorte');
        expect(source!.findAll('[data-cohort-chip]').map((chip: DOMWrapper<Element>) => chip.text())).toEqual(['Phenopacket Store']);
        expect(memberships!.props('label')).toBe('Kohorten');
        expect(memberships!.findAll('[data-cohort-chip]').map((chip: DOMWrapper<Element>) => chip.text())).toEqual([
            'Phenopacket Store (Quell-Kohorte)',
            'LIRICAL (Robinson et al. 2020)',
        ]);
    });

    it('shows no cohort facts for a record without cohorts', async () => {
        const { wrapper } = mountRecordPage({ ...recordWithCohorts, cohorts: undefined });

        await flushPromises();

        expect(wrapper.find('main').exists()).toBe(true);
        expect(wrapper.find('[data-record-cohorts]').exists()).toBe(false);
        expect(wrapper.text()).not.toContain('Quell-Kohorte');
    });
});

const recordWithCohorts : PatientRecord = {
    patient: {
        id: 'RD-Q1',
        gender: { code: 'female', display: 'Weiblich' },
        birthDate: '2021-03',
    },
    episodesOfCare: [],
    diagnoses: [],
    gmfcsStatus: [],
    hospitalization: {
        numberOfStays: { code: 'none' },
        numberOfDays: { code: 'none' },
    },
    hpoTerms: [],
    ngsReports: [],
    cohorts: {
        source: {
            code: 'phenopacket-store-2024',
            display: 'Phenopacket Store',
            system: 'dnpm-dip/cohort',
        },
        memberships: [
            {
                code: 'phenopacket-store-2024',
                display: 'Phenopacket Store',
                system: 'dnpm-dip/cohort',
            },
            {
                code: 'lirical-2020',
                display: 'LIRICAL (Robinson et al. 2020)',
                system: 'dnpm-dip/cohort',
            },
        ],
    },
};

function mountRecordPage(record: PatientRecord) {
    return mountModuleComponent(PageHost, {}, {
        'GET /rd/queries/:id/patient-record/:patientId': () => record,
        'GET /rd/similarity/config': () => fakeResponse(404, {}),
        'GET /rd/sites': () => ({ local: { code: 'site-a' }, others: [] }),
    });
}

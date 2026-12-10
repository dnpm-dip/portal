import { flushPromises } from '@vue/test-utils';
import { Suspense, defineComponent, h } from 'vue';
import { describe, expect, it } from 'vitest';
import OverviewPage from '../../../src/runtime/pages/query/[id]/patients/[patientId]/index.vue';
import type { PatientRecord } from '../../../src/runtime/domains';
import { mountModuleComponent } from '../../utils';

const record = {
    patient: {
        id: 'p-1',
        gender: { code: 'female', display: 'Weiblich' },
        birthDate: '2016-12',
        age: { value: 10, unit: 'Years' },
    },
    episodesOfCare: [{ id: 'e-1', period: { start: '2026-11-01' } }],
    diagnoses: [{
        id: 'd-1',
        recordedOn: '2026-11-23',
        familyControlLevel: { code: 'single-genome', display: 'Einzelgenom' },
        verificationStatus: { code: 'unsolved', display: 'Ungelöst' },
        codes: [{ code: 'ORPHA:284963', display: 'Marfan-Syndrom Typ 1' }],
        missingCodeReason: {
            code: 'no-matching-code', 
            display: 'Kein geeigneter Code verfügbar', 
            system: 'dnpm-dip/rd/diagnosis/missing-code-reason', 
        },
    }],
    hpoTerms: [],
} as unknown as PatientRecord;

describe('RD record overview', () => {
    it('renders codings as text, German labels and dates', async () => {
        const component = defineComponent({ setup: () => () => h(Suspense, null, { default: () => h(OverviewPage, { entity: { id: 'q-1' }, record }) }) });
        const { wrapper } = mountModuleComponent(component);

        await flushPromises();

        const text = wrapper.text().replace(/\s+/g, ' ');

        expect(text).toContain('Grund für fehlenden Code Kein geeigneter Code verfügbar');
        expect(text).not.toContain('no-matching-code');
        expect(text).toContain('Familienkontrolle Einzelgenom');
        expect(text).not.toContain('Family Control Level');
        expect(text).toContain('ORPHA:284963 Marfan-Syndrom Typ 1');
        expect(text).toContain('Erfasst am 23.11.2026');
        expect(text).toContain('seit 01.11.2026');
        expect(text).toContain('Geburtsmonat12.2016');
        expect(text).toContain('10 Jahre');
        expect(text).not.toContain('Years');
        expect(wrapper.findAll('h2').map((item) => item.text())).toContain('Diagnose');
    });
});

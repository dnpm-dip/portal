import { describe, expect, it } from 'vitest';
import DiagnosticsPage from '../../../src/runtime/pages/query/[id]/patients/[patientId]/diagnostics.vue';
import type { PatientRecord } from '../../../src/runtime/domains';
import { mountModuleComponent } from '../../utils';

const reference = { id: 'p-1' };
const record = {
    patient: { id: 'p-1', gender: { code: 'female' } },
    episodesOfCare: [],
    guidelineTherapies: [],
    guidelineProcedures: [],
    performanceStatus: [],
    ngsReports: [{
        id: 'r-1',
        issuedOn: '2026-01-18',
        patient: reference,
        specimen: reference,
        metadata: [],
        type: { code: 'panel', display: 'Panel' },
        results: {
            simpleVariants: [],
            copyNumberVariants: [],
            dnaFusions: [{
                id: 'f-1',
                patient: reference,
                fusionPartner5prime: {
                    gene: { code: 'x', display: 'EML4' }, 
                    chromosome: 'chr2', 
                    position: 1, 
                },
                fusionPartner3prime: {
                    gene: { code: 'y', display: 'ALK' }, 
                    chromosome: 'chr2', 
                    position: 2, 
                },
                reportedNumReads: 10,
            }],
            rnaFusions: [],
            rnaSeqs: [],
        },
    }],
} as unknown as PatientRecord;

describe('MTB record diagnostics', () => {
    it('shows counts in the NGS section headers, expands non-empty sections and states empty ones', () => {
        const { wrapper } = mountModuleComponent(DiagnosticsPage, { entity: { id: 'q-1' }, record });
        const headings = wrapper.findAll('h3').map((item) => item.text());
        const text = wrapper.text().replace(/\s+/g, ' ');

        expect(headings).toEqual(expect.arrayContaining(['SNV (0)', 'CNV (0)', 'DNA-Fusionen (1)', 'RNA-Fusionen (0)']));
        expect(text).toContain('Keine SNV berichtet.');
        expect(text).toContain('Keine CNV berichtet.');
        expect(text).toContain('Keine RNA-Fusionen berichtet.');
        expect(text).toContain('EML4');
        expect(text).toContain('18.01.2026');
        expect(text).not.toContain('2026-01-18');

        const toggle = wrapper.get('button[aria-label="DNA-Fusionen (1)"]');

        expect(toggle.attributes('aria-expanded')).toBe('true');
    });
});

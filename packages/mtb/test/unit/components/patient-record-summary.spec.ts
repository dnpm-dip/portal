import { describe, expect, it } from 'vitest';
import MPatientRecordSummary from '../../../src/runtime/components/core/MPatientRecordSummary.vue';
import { ngsCounts, summarizePatientRecord } from '../../../src/runtime/components/core/patient-record-summary';
import type { PatientRecord } from '../../../src/runtime/domains';
import { mountModuleComponent } from '../../utils';

const reference = { id: 'p-1' };

function createRecord(extra: Partial<PatientRecord> = {}): PatientRecord {
    return {
        patient: {
            id: 'p-1', 
            gender: { code: 'female' }, 
            birthDate: '1960-01', 
        },
        episodesOfCare: [],
        guidelineTherapies: [],
        guidelineProcedures: [],
        performanceStatus: [],
        diagnoses: [
            {
                id: 'd-2',
                patient: reference,
                recordedOn: '2026-01-02',
                code: { code: 'C78.0', display: 'Sekundäre Neubildung der Lunge' },
                type: { history: [{ value: { code: 'secondary', display: 'secondary' }, date: '2026-01-02' }] },
            },
            {
                id: 'd-1',
                patient: reference,
                recordedOn: '2026-01-01',
                code: { code: 'C34.9', display: 'Bronchus oder Lunge, nicht näher bezeichnet' },
                type: { history: [{ value: { code: 'main', display: 'main' }, date: '2026-01-01' }] },
            },
        ] as unknown as PatientRecord['diagnoses'],
        ngsReports: [
            {
                id: 'r-1',
                issuedOn: '2026-01-10',
                patient: reference,
                specimen: reference,
                metadata: [],
                type: { code: 'panel', display: 'Panel' },
                results: {
                    simpleVariants: [{
                        id: 's-1', 
                        gene: { code: 'HGNC:1', display: 'KRAS' }, 
                        proteinChange: 'p.G12C', 
                        dnaChange: 'c.34G>T', 
                    }],
                    copyNumberVariants: [{
                        id: 'c-1', 
                        type: { code: 'high-level-gain' }, 
                        reportedAffectedGenes: [{ code: 'HGNC:2', display: 'MET' }], 
                    }],
                    dnaFusions: [{
                        id: 'f-1', 
                        fusionPartner5prime: { gene: { code: 'x', display: 'EML4' } }, 
                        fusionPartner3prime: { gene: { code: 'y', display: 'ALK' } }, 
                    }],
                    rnaFusions: [{
                        id: 'f-2', 
                        fusionPartner5prime: { gene: { code: 'x', display: 'EML4' } }, 
                        fusionPartner3prime: { gene: { code: 'y', display: 'ALK' } }, 
                    }],
                    rnaSeqs: [],
                    tmb: { value: { value: 2.1, unit: 'Mut/Mb' }, interpretation: { code: 'low', display: 'niedrig' } },
                },
            },
        ] as unknown as PatientRecord['ngsReports'],
        carePlans: [
            {
                id: 'cp-1', 
                patient: reference, 
                issuedOn: '2026-01-15', 
            },
            {
                id: 'cp-2', 
                patient: reference, 
                issuedOn: '2026-02-15', 
            },
        ],
        ...extra,
    };
}

describe('patient record summary', () => {
    it('summarizes main diagnosis, findings, TMB and last board decision', () => {
        expect(summarizePatientRecord(createRecord())).toEqual({
            diagnosis: 'C34.9 Bronchus oder Lunge, nicht näher bezeichnet',
            findings: ['EML4::ALK', 'KRAS p.G12C', 'MET Amplifikation'],
            moreFindings: 0,
            tmb: 'TMB 2,1 Mut/Mb (niedrig)',
            lastBoardDecision: '2026-02-15',
        });
    });

    it('limits the findings and counts the rest', () => {
        expect(summarizePatientRecord(createRecord(), 1)).toMatchObject({ findings: ['EML4::ALK'], moreFindings: 2 });
    });

    it('counts every NGS section', () => {
        expect(ngsCounts(createRecord().ngsReports![0]!)).toEqual({
            snv: 1,
            cnv: 1,
            dnaFusions: 1,
            rnaFusions: 1,
            rnaSeqs: 0,
        });
    });

    it('renders the summary line with German dates', () => {
        const { wrapper } = mountModuleComponent(MPatientRecordSummary, { record: createRecord() });

        expect(wrapper.text().replace(/\s+/g, ' ')).toBe('C34.9 Bronchus oder Lunge, nicht näher bezeichnet · EML4::ALK, KRAS p.G12C, MET Amplifikation · TMB 2,1 Mut/Mb (niedrig) · letzter Beschluss 15.02.2026');
    });

    it('tells a report without alterations apart from a missing report', () => {
        const empty = createRecord({ carePlans: [] });

        empty.ngsReports![0]!.results = {
            simpleVariants: [], 
            copyNumberVariants: [], 
            dnaFusions: [], 
            rnaFusions: [], 
            rnaSeqs: [], 
        };
        expect(mountModuleComponent(MPatientRecordSummary, { record: empty }).wrapper.text()).toContain('keine Alterationen berichtet · kein Beschluss');
        expect(mountModuleComponent(MPatientRecordSummary, { record: createRecord({ ngsReports: [] }) }).wrapper.text()).toContain('kein NGS-Bericht');
    });
});

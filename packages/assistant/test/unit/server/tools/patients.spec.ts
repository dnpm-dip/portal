// @vitest-environment node
import { describe, expect, it } from 'vitest';
import mtbRecord from '../../../fixtures/mtb/patient-record.json';
import rdRecord from '../../../fixtures/rd/patient-record.json';
import { shortId, summarizeRecord } from '../../../../src/runtime/server/dip/patients';
import { DipError, ToolError } from '../../../../src/runtime/server/errors';
import { createFindPatientTool, createPatientRecordTool, createSimilarPatientsTool } from '../../../../src/runtime/server/tools/patients';
import { createToolContext } from './context';
import { createFakeDip } from './fake';

const PSEUDONYM = '0006a8c9-7718-54b1-a878-2c96205a6499';

function entry(id: string, extra: Record<string, unknown> = {}) {
    return {
        id,
        gender: { code: 'male', display: 'Männlich' },
        age: { value: 42, unit: 'Years' },
        vitalStatus: { code: 'alive', display: 'Lebend' },
        mainDiagnosis: { code: 'C64', display: 'Niere' },
        lastBoardDecision: '2026-01-31',
        shortId: shortId(id),
        shortIdShared: false,
        ...extra,
    };
}

describe('shortId', () => {
    it('matches the gateway test vectors', () => {
        expect(shortId('')).toBe('0HS7E7');
        expect(shortId('a')).toBe('J0RA9F');
        expect(shortId('4d593b1e-c778-4f06-b6ef-94617c3111a1')).toBe('55SCMN');
        expect(shortId('4D593B1E-C778-4F06-B6EF-94617C3111A1')).toBe('55SCMN');
        expect(shortId('cde81efe-b853-5e23-beff-015b38ff99aa')).toBe('9HB60T');
        expect(shortId('Ärztin')).toBe('NAS3G1');
    });
});

describe('summarizeRecord', () => {
    it('keeps the clinical content of an MTB record and drops ids and the pseudonym', () => {
        const summary = summarizeRecord('mtb', mtbRecord);
        const text = JSON.stringify(summary);

        expect(summary.diagnoses[0]).toMatchObject({ code: 'Bösartige Neubildung der Niere, ausgenommen Nierenbecken (C64)', main: true });
        expect(text).toContain('TP53 p.Cys135Phe');
        expect(text).toContain('4.89 mut/Mb');
        expect(summary.carePlans[0].medications[0]).toMatchObject({
            priority: '1',
            drugs: 'Everolimus (L01EG02)',
            evidence: 'm1B',
            variants: ['SNV VHL p.Ser183Ter'],
        });
        expect(text).not.toContain(PSEUDONYM);
        expect(text).not.toContain('"id"');
        expect(text.length).toBeLessThan(8192);
    });

    it('summarises an RD record with diagnoses, HPO terms and variants', () => {
        const summary = summarizeRecord('rd', rdRecord);
        const text = JSON.stringify(summary);

        expect(summary.diagnoses[0]).toMatchObject({ codes: ['Q87.5'], verificationStatus: 'unconfirmed' });
        expect(summary.hpoTerms).toContain('Delayed speech and language development (HP:0000750)');
        expect(summary.ngs[0].smallVariants[0]).toMatchObject({ genes: 'KMT2D', acmgClass: '3' });
        expect(text).not.toContain('0007fd6b');
    });
});

describe('find_patient', () => {
    it('looks the code up in a local query without criteria and hides the pseudonym behind a handle', async () => {
        const { dip, calls } = createFakeDip(({ method, path }) => {
            if (method === 'POST' && path === 'mtb/queries') {
                return { id: 'session-1' };
            }

            return { size: 1, entries: [entry(PSEUDONYM)] };
        });
        const { ctx, emitted } = createToolContext(dip);
        const result = await createFindPatientTool().run(ctx, { id: '2dzwyq' }) as Record<string, any>;

        expect(calls.map((c) => [c.method, c.path, c.body])).toEqual([
            ['POST', 'mtb/queries', { mode: { code: 'local' } }],
            ['POST', 'mtb/queries/session-1/patient-directory:lookup', { id: '2dzwyq' }],
        ]);
        expect(result).toMatchObject({
            matches: 1,
            patients: [{
                patient: 'p1', 
                shortId: '2DZWYQ', 
                age: 42, 
                mainDiagnosis: 'Niere (C64)', 
            }], 
        });
        expect(JSON.stringify(result)).not.toContain(PSEUDONYM);
        expect(JSON.stringify(emitted)).not.toContain(PSEUDONYM);
        expect(emitted[0]).toMatchObject({ type: 'result', card: { kind: 'table', rows: [['2DZWYQ', 'Männlich', 42, 'Niere (C64)', '2026-01-31']] } });
        expect(ctx.state.patients?.p1?.id).toBe(PSEUDONYM);
    });

    it('asks the model to let the user choose when several patients share a code', async () => {
        const { dip } = createFakeDip(({ path }) => (path.endsWith('queries') ?
            { id: 's' } :
            { size: 2, entries: [entry('a-1', { shortIdShared: true }), entry('b-2', { shortIdShared: true })] }));
        const { ctx } = createToolContext(dip);
        const result = await createFindPatientTool().run(ctx, { id: 'ABCDEF' }) as Record<string, any>;

        expect(result.patients.map((p: { patient: string }) => p.patient)).toEqual(['p1', 'p2']);
        expect(result.note).toContain('ask which one is meant');
    });

    it('renews an expired session once and reports a refused permission', async () => {
        let sessions = 0;
        const { dip, calls } = createFakeDip(({ path }) => {
            if (path === 'mtb/queries') {
                sessions += 1;

                return { id: `s${sessions}` };
            }

            if (path === 'mtb/queries/s1/patient-directory:lookup' && calls.length > 2) {
                throw new DipError(404, 'Invalid Query ID, your query session probably timed out');
            }

            return { size: 0, entries: [] };
        });
        const { ctx } = createToolContext(dip);
        const tool = createFindPatientTool();

        await tool.run(ctx, { id: 'x' });
        await tool.run(ctx, { id: 'y' });

        expect(calls.filter((c) => c.method !== 'DELETE').map((c) => c.path)).toEqual([
            'mtb/queries',
            'mtb/queries/s1/patient-directory:lookup',
            'mtb/queries/s1/patient-directory:lookup',
            'mtb/queries',
            'mtb/queries/s2/patient-directory:lookup',
        ]);

        const refused = createFakeDip(({ path }) => {
            if (path === 'mtb/queries') {
                return { id: 's' };
            }

            throw new DipError(403, 'Forbidden');
        });

        await expect(tool.run(createToolContext(refused.dip).ctx, { id: 'x' })).rejects.toThrow(ToolError);
    });
});

describe('get_patient_record', () => {
    it('reads only patients a tool returned, by their pseudonym, URL-encoded', async () => {
        const { dip, calls } = createFakeDip(({ method }) => (method === 'POST' ? { id: 'q 1' } : mtbRecord));
        const { ctx } = createToolContext(dip);
        const tool = createPatientRecordTool();

        await expect(tool.run(ctx, { patient: 'p1' })).rejects.toThrow(/Call find_patient first/);
        expect(calls).toHaveLength(0);

        ctx.state.patients = {
            p1: {
                handle: 'p1',
                id: 'PSN/Case #1',
                shortId: 'ABCDEF',
            },
        };

        const result = await tool.run(ctx, { patient: 'p1' }) as Record<string, any>;

        expect(calls.at(-1)?.path).toBe('mtb/queries/q 1/patient-record/PSN%2FCase%20%231');
        expect(result).toMatchObject({ patient: 'p1', shortId: 'ABCDEF' });
        expect(result.carePlans).toBeDefined();
        expect(tool.summarize?.(result)).toBe('Akte ABCDEF');
    });
});

describe('find_similar_patients', () => {
    it('runs a standard similarity search and gives each similar patient a handle', async () => {
        const { dip, calls } = createFakeDip(() => ({
            counts: { checked: 100, eligible: 80 },
            results: [
                {
                    patientId: PSEUDONYM,
                    rank: 0,
                    label: 'HIGH',
                    S: 1,
                },
                {
                    patientId: 'other-1',
                    rank: 1,
                    label: 'HIGH',
                    S: 0.66812,
                    C: 1,
                    rowItems: { notes: [{ text: 'Gleiche Variante KRAS G12C', tone: 'INFO' }] },
                    modalities: [{
                        rowItems: {
                            matches: [{
                                display: 'KRAS G12C', 
                                relation: 'gleiche Variante', 
                                tone: 'EXACT', 
                            }], 
                        }, 
                    }],
                    summary: {
                        ageYears: 61,
                        sex: 'female',
                        mainDiagnosis: { code: 'C34.3', display: 'Lunge' },
                        lastRecommendation: {
                            issuedOn: '2025-03-10', 
                            medications: [{ code: 'L01XX73', display: 'Sotorasib' }], 
                            levelOfEvidence: 'm1A', 
                        },
                        bestResponse: { response: { code: 'PR', display: 'partielle Remission' }, date: '2025-07-02' },
                        genes: null,
                    },
                },
            ],
        }));
        const { ctx, emitted } = createToolContext(dip);

        ctx.state.patients = {
            p1: {
                handle: 'p1',
                id: PSEUDONYM,
                shortId: '2DZWYQ',
            },
        };
        ctx.state.nextPatient = 2;

        const result = await createSimilarPatientsTool().run(ctx, { patient: 'p1' }) as Record<string, any>;

        expect(calls[0]).toMatchObject({
            method: 'POST',
            path: 'mtb/similarity/searches',
            body: {
                contract: 'v0.3',
                useCase: 'MTB',
                indexPatientId: PSEUDONYM,
                parameters: { measure: 'STANDARD' },
                limit: 10,
            },
        });
        expect(result.patients).toEqual([{
            patient: 'p2',
            shortId: shortId('other-1'),
            rank: 1,
            similarity: 'hoch',
            score: 0.668,
            coverage: 1,
            reasons: ['Gleiche Variante KRAS G12C'],
            matches: ['KRAS G12C: gleiche Variante'],
            summary: {
                age: 61,
                sex: 'female',
                mainDiagnosis: 'Lunge (C34.3)',
                lastRecommendation: {
                    issuedOn: '2025-03-10', 
                    drugs: 'Sotorasib (L01XX73)', 
                    evidence: 'm1A', 
                },
                bestResponse: 'partielle Remission (PR) (2025-07-02)',
            },
        }]);
        expect(JSON.stringify([result, emitted])).not.toContain('other-1');
        expect(ctx.state.patients.p2?.id).toBe('other-1');
    });

    it('explains a disabled feature or an index that is not ready', async () => {
        const tool = createSimilarPatientsTool();

        for (const [status, message] of [[404, /not available/], [503, /still being built/]] as const) {
            const { dip } = createFakeDip(() => {
                throw new DipError(status, 'x');
            });
            const { ctx } = createToolContext(dip);

            ctx.state.patients = {
                p1: {
                    handle: 'p1',
                    id: 'a',
                    shortId: 'J0RA9F',
                },
            };

            await expect(tool.run(ctx, { patient: 'p1' })).rejects.toThrow(message);
        }
    });
});

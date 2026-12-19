// @vitest-environment node
import { 
    describe, 
    expect, 
    it, 
    vi, 
} from 'vitest';
import { z } from 'zod';
import cohortFilter from '../../../fixtures/mtb/filters-cohort.json';
import { resetQueryCaches } from '../../../../src/runtime/server/dip/queries';
import { DipError } from '../../../../src/runtime/server/errors';
import { createTools } from '../../../../src/runtime/server/tools';
import { getViewSchema, rdCriteriaSchema, runQuerySchema } from '../../../../src/runtime/server/tools/schemas';
import { createToolContext } from './context';
import { createFakeDip } from './fake';

describe('tool contracts', () => {
    it('creates five tools with strict schemas convertible to JSON Schema', () => {
        const tools = createTools();

        expect(tools.map((tool) => tool.name)).toEqual(['describe_data', 'lookup_code', 'run_query', 'get_view', 'cannot_answer']);

        for (const tool of tools) {
            expect(() => z.toJSONSchema(tool.schema, { io: 'input' })).not.toThrow();
            expect(z.toJSONSchema(tool.schema, { io: 'input' })).toMatchObject({ additionalProperties: false });
            expect(tool.description.length).toBeGreaterThan(20);
            expect(tool.label.length).toBeGreaterThan(0);
        }

        expect(tools[0].schema.safeParse({ unexpected: true }).success).toBe(false);
    });

    it('adds the patient tools only in care mode, and similarity only with its permission', () => {
        expect(createTools({ care: false, similarity: true }).map((tool) => tool.name)).not.toContain('find_patient');
        expect(createTools({ care: true }).map((tool) => tool.name)).toEqual([
            'describe_data', 
            'lookup_code', 
            'run_query', 
            'get_view', 
            'find_patient', 
            'get_patient_record', 
            'cannot_answer',
        ]);

        const care = createTools({ care: true, similarity: true });

        expect(care.map((tool) => tool.name)).toContain('find_similar_patients');

        for (const tool of care) {
            expect(z.toJSONSchema(tool.schema, { io: 'input' })).toMatchObject({ additionalProperties: false });
        }

        expect(care.find((tool) => tool.name === 'cannot_answer')?.answer?.({ reason: '' })).not.toContain('aggregierten');
        expect(createTools().find((tool) => tool.name === 'cannot_answer')?.answer?.({ reason: '' }))
            .toBe('Diese Frage kann ich mit den aggregierten Daten dieses Standorts nicht beantworten.');
    });

    it('points describe_data to care mode only where the site offers it', async () => {
        const { ctx } = createToolContext({
            get: vi.fn(),
            post: vi.fn(),
            put: vi.fn(),
            delete: vi.fn(),
        });
        const limitations = async (options: Parameters<typeof createTools>[0]) => {
            const tool = createTools(options).find((item) => item.name === 'describe_data')!;

            return (await tool.run(ctx, {}) as { limitations: string }).limitations;
        };

        expect(await limitations({})).toContain('Only aggregates are available; single-patient questions and treatment recommendations cannot be answered.');
        expect(await limitations({})).not.toContain('care-mode');
        expect(await limitations({ careAvailable: true })).toContain('single patients need the care-mode tools');
        expect(await limitations({ care: true, careAvailable: true })).toContain('single patients need the care-mode tools');
    });

    it('accepts only valid survival type/grouping pairs', () => {
        expect(getViewSchema.safeParse({
            handle: 'q1', 
            view: 'survival-statistics', 
            survival: { type: 'os', grouping: 'therapy' },
        }).success).toBe(false);
        expect(getViewSchema.safeParse({
            handle: 'q1', 
            view: 'survival-statistics', 
            survival: { type: 'pfs', grouping: 'therapy' },
        }).success).toBe(true);
    });

    it('acknowledges cannot_answer without an API call', async () => {
        const tool = createTools().find((item) => item.name === 'cannot_answer')!;
        const { ctx } = createToolContext({
            get: vi.fn(), 
            post: vi.fn(), 
            put: vi.fn(), 
            delete: vi.fn(),
        });

        await expect(tool.run(ctx, { reason: 'Single patient requested', suggestion: 'Ask for an aggregate' })).resolves.toEqual({ acknowledged: true });
        expect(ctx.dip.get).not.toHaveBeenCalled();
        expect(ctx.dip.post).not.toHaveBeenCalled();
    });

    it('explains that RD ORPHA and ICD-10-GM diagnoses expand while Alpha-ID-SE is exact', async () => {
        const tool = createTools().find((item) => item.name === 'describe_data')!;
        const { ctx } = createToolContext({
            get: vi.fn(),
            post: vi.fn(),
            put: vi.fn(),
            delete: vi.fn(),
        }, 'rd');
        const result = await tool.run(ctx, {}) as { criteria: string };

        for (const text of [result.criteria, rdCriteriaSchema.shape.diagnoses.description!]) {
            expect(text).toContain('expand to all descendants');
            expect(text).toContain('not an exact prevalence');
            expect(text).toContain('Alpha-ID-SE codes match exactly');
        }
    });

    it('still describes both criteria shapes to the model', () => {
        const schema = z.toJSONSchema(runQuerySchema) as any;

        expect(schema.properties.criteria.anyOf).toHaveLength(2);
        expect(schema.properties.criteria).not.toHaveProperty('default');
    });

    it('lets run_query take cohorts beside the criteria and get_view the cohorts view', () => {
        const schema = z.toJSONSchema(runQuerySchema) as any;

        expect(schema.properties.cohorts.description).toContain('result filter');
        expect(schema.required).toEqual(['criteria']);
        expect(getViewSchema.safeParse({
            handle: 'q1', 
            view: 'cohorts', 
            part: 'source', 
        }).success).toBe(true);
    });
});

describe('describe_data cohorts', () => {
    const describeData = () => createTools().find((item) => item.name === 'describe_data')!;

    it('lists the cohorts of the site sorted by code, from a local query without criteria that it deletes', async () => {
        resetQueryCaches();

        const { dip, calls } = createFakeDip((call) => {
            if (call.method === 'POST') {
                return { id: 'all' };
            }

            return call.method === 'GET' ? cohortFilter.response.body : undefined;
        });
        const { ctx } = createToolContext(dip);
        const result = await describeData().run(ctx, {}) as Record<string, any>;

        expect(calls.map((call) => [call.method, call.path, call.body])).toEqual([
            ['POST', 'mtb/queries', { mode: { code: 'local' } }],
            ['GET', 'mtb/queries/all/filters/cohort', undefined],
            ['DELETE', 'mtb/queries/all', undefined],
        ]);
        expect(result.cohorts).toEqual([
            { code: 'msk-chord-2024', display: 'MSK-CHORD (Jee et al. 2024)' },
            { code: 'msk-impact-2017', display: 'MSK-IMPACT 2017 (Zehir et al. 2017)' },
            { code: 'tmb-mskcc-2018', display: 'TMB ICI MSK (Samstein et al. 2019)' },
        ]);
        expect(result.cohortFilter).toContain('not a criterion but a result filter');
        expect(result.cohortFilter).toContain('source cohort is the study whose data built the record');
        expect(result.views).toContain('cohorts counts patients per cohort');

        await describeData().run(ctx, {});
        expect(calls).toHaveLength(3);
    });

    it('lists the RD cohorts of the site from an RD query without criteria, counted in cases', async () => {
        resetQueryCaches();

        const { dip, calls } = createFakeDip((call) => {
            if (call.method === 'POST') {
                return { id: 'all' };
            }

            return call.method === 'GET' ?
                {
                    code: [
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
                } :
                undefined;
        });
        const result = await describeData().run(createToolContext(dip, 'rd').ctx, {}) as Record<string, any>;

        expect(calls.map((call) => [call.method, call.path, call.body])).toEqual([
            ['POST', 'rd/queries', { mode: { code: 'local' }, criteria: {} }],
            ['GET', 'rd/queries/all/filters/cohort', undefined],
            ['DELETE', 'rd/queries/all', undefined],
        ]);
        expect(result.useCase).toBe('rd');
        expect(result.cohorts).toEqual([
            { code: 'lirical-2020', display: 'LIRICAL (Robinson et al. 2020)' },
            { code: 'phenopacket-store-2024', display: 'Phenopacket Store' },
        ]);
        expect(result.cohortFilter).toContain('only cases in at least one of these cohorts');
        expect(result.cohortFilter).toContain('"LIRICAL"');
        expect(result.views).toContain('cohorts counts cases per cohort');
        expect(result.limitations).not.toContain('RD records have no cohorts');
    });

    it('says when the cohorts cannot be listed, in MTB and RD', async () => {
        resetQueryCaches();

        const { dip, calls } = createFakeDip((call) => {
            if (call.method === 'POST') {
                return { id: 'all' };
            }

            if (call.method === 'GET') {
                throw new DipError(500, 'scala.MatchError');
            }

            return undefined;
        });
        const mtb = await describeData().run(createToolContext(dip).ctx, {}) as Record<string, any>;

        expect(mtb.cohorts).toMatch(/^unavailable/);
        expect(calls.some((call) => call.method === 'DELETE')).toBe(true);

        calls.length = 0;

        const rd = await describeData().run(createToolContext(dip, 'rd').ctx, {}) as Record<string, any>;

        expect(rd.cohorts).toMatch(/^unavailable/);
        expect(calls.map((call) => [call.method, call.path])).toEqual([
            ['POST', 'rd/queries'],
            ['GET', 'rd/queries/all/filters/cohort'],
            ['DELETE', 'rd/queries/all'],
        ]);
    });
});

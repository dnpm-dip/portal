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

    it('lists the cohorts in groups when DIP sends groups, and explains the group filter', async () => {
        resetQueryCaches();

        const cohort = (code: string, display: string) => ({
            code, 
            display, 
            system: 'dnpm-dip/cohort', 
        });
        const { dip } = createFakeDip((call) => {
            if (call.method === 'POST') {
                return { id: 'all' };
            }

            return call.method === 'GET' ?
                {
                    code: [
                        cohort('monies-2017-esm', 'Monies 2017 (ESM)'),
                        cohort('lirical-2020', 'LIRICAL (Robinson et al. 2020)'),
                        cohort('monies-2017', 'Monies 2017'),
                        cohort('yuen-2017', 'Yuen 2017'),
                    ],
                    groups: [
                        {
                            group: {
                                code: 'denovo-db', 
                                display: 'denovo-db', 
                                system: 'dnpm-dip/cohort-group', 
                            },
                            cohorts: [cohort('monies-2017', 'Monies 2017'), cohort('monies-2017-esm', 'Monies 2017 (ESM)')],
                        },
                        {
                            group: {
                                code: 'lirical-2020', 
                                display: 'LIRICAL (Robinson et al. 2020)', 
                                system: 'dnpm-dip/cohort-group', 
                            },
                            cohorts: [cohort('lirical-2020', 'LIRICAL (Robinson et al. 2020)')],
                        },
                    ],
                } :
                undefined;
        });
        const result = await describeData().run(createToolContext(dip, 'rd').ctx, {}) as Record<string, any>;

        expect(result.cohorts).toEqual([
            {
                code: 'denovo-db',
                display: 'denovo-db',
                cohorts: [
                    { code: 'monies-2017', display: 'Monies 2017' },
                    { code: 'monies-2017-esm', display: 'Monies 2017 (ESM)' },
                ],
            },
            { code: 'lirical-2020', display: 'LIRICAL (Robinson et al. 2020)' },
            { code: 'yuen-2017', display: 'Yuen 2017' },
        ]);
        expect(result).not.toHaveProperty('cohortsOmitted');
        expect(result.cohortGroups).toContain('Filtering by a whole group means passing all its cohort codes');
        expect(result.cohortGroups).toContain('A case in several cohorts of a group counts once.');
    });

    it('lists all 83 cohorts of a site in groups, but caps a flat list at 50', async () => {
        const cohorts = Array.from({ length: 83 }, (_, index) => ({
            code: `cohort-${String(index).padStart(2, '0')}`,
            display: `Kohorte ${index}`,
            system: 'dnpm-dip/cohort',
        }));
        const groups = [{
            group: {
                code: 'denovo-db', 
                display: 'denovo-db', 
                system: 'dnpm-dip/cohort-group', 
            },
            cohorts: cohorts.slice(0, 29),
        }];
        const run = async (body: Record<string, unknown>) => {
            resetQueryCaches();

            const { dip } = createFakeDip((call) => {
                if (call.method === 'POST') {
                    return { id: 'all' };
                }

                return call.method === 'GET' ? body : undefined;
            });

            return await describeData().run(createToolContext(dip, 'rd').ctx, {}) as Record<string, any>;
        };

        const grouped = await run({ code: cohorts, groups });
        const listed = grouped.cohorts.flatMap((entry: { code: string, cohorts?: unknown[] }) => entry.cohorts ?? [entry]);

        expect(grouped.cohorts).toHaveLength(55);
        expect(grouped.cohorts.find((entry: { code: string }) => entry.code === 'denovo-db').cohorts).toHaveLength(29);
        expect(listed).toHaveLength(83);
        expect(grouped).not.toHaveProperty('cohortsOmitted');

        const flat = await run({ code: cohorts });

        expect(flat.cohorts).toHaveLength(50);
        expect(flat.cohortsOmitted).toBe(33);
        expect(flat).not.toHaveProperty('cohortGroups');

        // An empty catalogue: the gateway sends every cohort as a group of its own.
        const ownGroups = await run({ code: cohorts, groups: cohorts.map((cohort) => ({ group: { ...cohort, system: 'dnpm-dip/cohort-group' }, cohorts: [cohort] })) });

        expect(ownGroups).toEqual(flat);
    });

    it('keeps the grouped cohort list of real sizes within the 8 KB of a tool result, in RD and MTB', async () => {
        // Group sizes of conf/cohort-groups.tsv of the gateway; cohort names of about 50 characters like the real ones.
        const sizes = {
            rd: {
                benchmarks: 21,
                'denovo-db': 29,
                'diagnostics-germany': 3,
                'diagnostics-middle-east': 3,
                'diagnostics-other': 13,
                'ga4gh-phenopacket-store': 1,
                'llm-case-reports': 2,
                mitophen: 1,
                pavs: 6,
                'solve-rd': 2,
                'translate-namse': 3,
            },
            mtb: {
                'cri-iatlas': 2,
                drup: 13,
                'dfci-broad': 3,
                msk: 11,
                most: 7,
                'nct-dkfz': 5,
                tcga: 1,
                'other-precision-studies': 8,
            },
        };

        for (const [useCase, groupSizes] of Object.entries(sizes) as ['rd' | 'mtb', Record<string, number>][]) {
            resetQueryCaches();

            const groups = Object.entries(groupSizes).map(([group, size]) => ({
                group: {
                    code: group,
                    display: `Sammlung ${group} (Studien und Datensätze)`,
                    system: 'dnpm-dip/cohort-group',
                },
                cohorts: Array.from({ length: size }, (_, index) => ({
                    code: `${group}-cohort-${index}`,
                    display: `Kohorte ${index} der Sammlung ${group} (Müller et al. 2024)`,
                    system: 'dnpm-dip/cohort',
                })),
            }));
            const cohorts = groups.flatMap((group) => group.cohorts);
            const { dip } = createFakeDip((call) => {
                if (call.method === 'POST') {
                    return { id: 'all' };
                }

                return call.method === 'GET' ? { code: cohorts, groups } : undefined;
            });
            const tool = createTools({ careAvailable: true }).find((item) => item.name === 'describe_data')!;
            const result = await tool.run(createToolContext(dip, useCase).ctx, {}) as Record<string, any>;
            const listed = result.cohorts.flatMap((entry: { code: string, cohorts?: unknown[] }) => entry.cohorts ?? [entry]);
            const named = result.cohorts.filter((entry: { cohorts?: unknown[] }) => typeof entry.cohorts?.[0] === 'object');

            expect(Buffer.byteLength(JSON.stringify(result), 'utf8')).toBeLessThanOrEqual(8192);
            expect(result.cohorts).toHaveLength(groups.length);
            expect(listed).toHaveLength(cohorts.length);
            expect(result).not.toHaveProperty('cohortsOmitted');
            // The smallest groups keep the names of their cohorts.
            expect(named.map((entry: { code: string }) => entry.code)).toContain(useCase === 'rd' ? 'llm-case-reports' : 'cri-iatlas');
        }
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

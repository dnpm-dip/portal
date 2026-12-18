// @vitest-environment node
import { 
    beforeEach, 
    describe, 
    expect, 
    it, 
} from 'vitest';
import diagnosis from '../../../fixtures/mtb/query-a-diagnosis-C34.json';
import geneDiagnosis from '../../../fixtures/mtb/query-b-C34-KRAS-SNV.json';
import rdQuery from '../../../fixtures/rd/c-hpo-and-gene.json';
import { CATALOG_URIS } from '../../../../src/runtime/server/catalog/constants';
import { resetCatalogCache } from '../../../../src/runtime/server/catalog';
import { resetQueryCaches } from '../../../../src/runtime/server/dip/queries';
import { DipError, ToolError } from '../../../../src/runtime/server/errors';
import { createRunQueryTool } from '../../../../src/runtime/server/tools/run-query';
import { runQuerySchema } from '../../../../src/runtime/server/tools/schemas';
import { catalogFixture } from './catalog-fixtures';
import { createToolContext } from './context';
import { createFakeDip } from './fake';

interface IQueryOptions {
    count?: number;
    total?: number;
    queryBody?: Record<string, unknown>;
    noResults?: boolean;
    missingDisplay?: boolean;
    countStatus?: number;
}

function queryFake(useCase: 'mtb' | 'rd', options: IQueryOptions = {}) {
    const mainId = 'query-main';
    const totalId = 'query-total';
    const source = useCase === 'mtb' ? geneDiagnosis.response.body : rdQuery.submit.response.body;

    return createFakeDip((call) => {
        if (call.path === 'coding/codesystems') {
            return catalogFixture(call.path, call.options.query?.uri as string | undefined);
        }

        if (call.method === 'POST' && call.path === `${useCase}/queries`) {
            const body = call.body as { criteria?: unknown };

            if ((useCase === 'mtb' && body.criteria === undefined) || (useCase === 'rd' && Object.keys(body.criteria as object).length === 0)) {
                return {
                    ...source, 
                    id: totalId, 
                    criteria: useCase === 'rd' ? {} : undefined, 
                };
            }

            if (options.noResults) {
                throw new DipError(404, 'Query returned no results');
            }

            const custom = options.queryBody ?? source;

            if (options.missingDisplay) {
                return {
                    ...custom,
                    id: mainId,
                    criteria: { tumorEntities: [{ code: 'C34', system: CATALOG_URIS.icd10gm }] },
                };
            }

            return { ...custom, id: mainId };
        }

        if (call.method === 'GET' && call.path.endsWith('/patient-matches')) {
            if (options.countStatus) {
                throw new DipError(options.countStatus, 'Forbidden');
            }

            return { size: call.path.includes(totalId) ? (options.total ?? 10329) : (options.count ?? 312), entries: [] };
        }

        if (call.method === 'DELETE') {
            return {};
        }

        throw new Error(`Unexpected ${call.method} ${call.path}`);
    });
}

describe('run_query', () => {
    beforeEach(() => {
        resetCatalogCache();
        resetQueryCaches();
    });

    it('submits the recorded MTB body and builds the German population statement', async () => {
        const { dip, calls } = queryFake('mtb');
        const { ctx, emitted } = createToolContext(dip);
        const result = await createRunQueryTool().run(ctx, {
            criteria: {
                diagnoses: ['C34'],
                genes: { operator: 'and', items: [{ gene: 'HGNC:6407', type: 'SNV' }] },
            },
        }) as any;

        const submission = calls.find((call) => call.method === 'POST' && (call.body as any).criteria?.geneAlterations);

        expect(submission?.body).toEqual(geneDiagnosis.request.body);
        expect(result.statement).toBe('Diagnose C34 (inkl. Unterkodes) UND SNV in KRAS: 312 von 10.329 Patienten');
        expect(result.criteria.genes.items[0].gene).toEqual({ code: 'HGNC:6407', display: 'KRAS' });
        expect(emitted[0]).toMatchObject({
            type: 'query',
            card: {
                handle: 'q1', 
                count: 312, 
                total: 10329, 
                url: '/mtb/query/query-main/summary', 
            }, 
        });
        expect(JSON.stringify(emitted)).not.toContain('patient-record');
    });

    it('submits RD criteria and uses Fälle in the statement', async () => {
        const { dip, calls } = queryFake('rd', { count: 52, total: 8435 });
        const { ctx } = createToolContext(dip, 'rd');
        const result = await createRunQueryTool().run(ctx, { criteria: { hpo: ['HP:0001166'], variants: [{ gene: 'HGNC:3603' }] } }) as any;
        const submission = calls.find((call) => call.method === 'POST' && (call.body as any).criteria?.hpoTerms);

        expect(submission?.body).toEqual(rdQuery.submit.request.body);
        expect(result.statement).toBe('HPO-Merkmal HP:0001166 UND Variante FBN1: 52 von 8.435 Fälle');
    });

    it('rejects unknown and empty criteria with actionable ToolErrors', async () => {
        const { dip, calls } = queryFake('mtb');
        const { ctx } = createToolContext(dip);

        await expect(createRunQueryTool().run(ctx, { criteria: { diagnoses: ['ZZZ'] } })).rejects.toThrow(ToolError);
        await expect(createRunQueryTool().run(ctx, { criteria: { diagnoses: ['ZZZ'] } })).rejects.toThrow('lookup_code');
        await expect(createRunQueryTool().run(ctx, { criteria: {} })).rejects.toThrow('At least one non-empty MTB criterion');
        expect(calls.filter((call) => call.method === 'POST')).toHaveLength(0);
    });

    it('treats nullable optional fields as absent', async () => {
        const nullable = {
            diagnoses: ['C34'],
            morphologies: null,
            genes: null,
            drugs: null,
            responses: null,
        };

        expect(runQuerySchema.parse({ criteria: nullable }).criteria).toMatchObject(nullable);

        const { dip, calls } = queryFake('mtb', { queryBody: diagnosis.response.body });
        const { ctx } = createToolContext(dip);

        await createRunQueryTool().run(ctx, { criteria: nullable });

        const submission = calls.find((call) => call.method === 'POST' && (call.body as any).criteria?.tumorEntities);

        expect(submission?.body).toEqual(diagnosis.request.body);
    });

    it('registers a zero-match handle with an empty URL on a no-results 404', async () => {
        const { dip } = queryFake('mtb', { noResults: true });
        const { ctx, emitted } = createToolContext(dip);
        const result = await createRunQueryTool().run(ctx, { criteria: { diagnoses: ['C34'] } }) as any;

        expect(result).toMatchObject({
            handle: 'q1', 
            count: 0, 
            total: 10329, 
        });
        expect(ctx.state.queries.q1.queryId).toBe('');
        expect(emitted[0]).toMatchObject({ type: 'query', card: { queryId: '', url: '' } });
    });

    it('deletes the session and rejects an echo without display', async () => {
        const { dip, calls } = queryFake('mtb', { missingDisplay: true });
        const { ctx } = createToolContext(dip);

        await expect(createRunQueryTool().run(ctx, { criteria: { diagnoses: ['C34'] } })).rejects.toThrow('echo has no display');
        expect(calls.some((call) => call.method === 'DELETE' && call.path === 'mtb/queries/query-main')).toBe(true);
        expect(ctx.state.queries).toEqual({});
    });

    it('turns a count 403 into a permission ToolError', async () => {
        const { dip } = queryFake('mtb', { countStatus: 403 });
        const { ctx } = createToolContext(dip);

        await expect(createRunQueryTool().run(ctx, { criteria: { diagnoses: ['C34'], genes: { operator: 'and', items: [{ gene: 'HGNC:6407', type: 'SNV' }] } } })).rejects.toThrow('mtb_result_summary_read');
    });
});

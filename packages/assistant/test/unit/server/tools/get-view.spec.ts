// @vitest-environment node
import { 
    beforeEach, 
    describe, 
    expect, 
    it, 
} from 'vitest';
import queryFixture from '../../../fixtures/mtb/query-a-diagnosis-C34.json';
import demographicsFixture from '../../../fixtures/mtb/view-demographics.json';
import survivalFixture from '../../../fixtures/mtb/view-survival-statistics-default.json';
import { resetCatalogCache } from '../../../../src/runtime/server/catalog';
import { resetQueryCaches } from '../../../../src/runtime/server/dip/queries';
import { DipError, ToolError } from '../../../../src/runtime/server/errors';
import { createGetViewTool } from '../../../../src/runtime/server/tools/get-view';
import { catalogFixture } from './catalog-fixtures';
import { createToolContext } from './context';
import { createFakeDip } from './fake';

function seedContext(dip: any, queryId = 'query-old') {
    const { ctx, emitted } = createToolContext(dip);

    ctx.state.queries.q1 = {
        handle: 'q1',
        useCase: 'mtb',
        criteria: { diagnoses: ['C34'] },
        queryId,
        count: 312,
        total: 10329,
        updatedAt: Date.now(),
    };
    ctx.state.nextHandle = 2;

    return { ctx, emitted };
}

function viewFake(expired = false) {
    return createFakeDip((call) => {
        if (call.path === 'coding/codesystems') {
            return catalogFixture(call.path, call.options.query?.uri as string | undefined);
        }

        if (call.method === 'GET' && call.path === 'mtb/queries/query-old') {
            if (expired) {
                throw new DipError(404, 'Invalid Query ID');
            }

            return { ...queryFixture.response.body, id: 'query-old' };
        }

        if (call.method === 'GET' && call.path === 'mtb/queries/query-new') {
            return { ...queryFixture.response.body, id: 'query-new' };
        }

        if (call.method === 'POST' && call.path === 'mtb/queries') {
            const total = (call.body as any).criteria === undefined;

            return {
                ...queryFixture.response.body, 
                id: total ? 'query-total' : 'query-new', 
                ...(total ? { criteria: undefined } : {}), 
            };
        }

        if (call.method === 'GET' && call.path.endsWith('/patient-matches')) {
            return { size: call.path.includes('query-total') ? 10329 : 312, entries: [] };
        }

        if (call.method === 'DELETE') {
            return {};
        }

        if (call.method === 'GET' && call.path.endsWith('/demographics')) {
            return demographicsFixture.response.body;
        }

        if (call.method === 'GET' && call.path.endsWith('/survival-statistics')) {
            return survivalFixture.response.body;
        }

        throw new Error(`Unexpected ${call.method} ${call.path}`);
    });
}

describe('get_view', () => {
    beforeEach(() => {
        resetCatalogCache();
        resetQueryCaches();
    });

    it('reduces a distribution to 20 rows plus other', async () => {
        const { dip, calls } = viewFake();
        const { ctx, emitted } = seedContext(dip);
        const body = structuredClone(demographicsFixture.response.body);

        body.genderDistribution = {
            total: 25,
            elements: Array.from({ length: 25 }, (_, index) => ({
                key: { code: `group-${index + 1}`, display: `Gruppe ${index + 1}` },
                value: { count: 1, percent: 4 },
            })),
        };

        const original = dip.get;

        dip.get = (path, options) => path.endsWith('/demographics') ? Promise.resolve(body) : original(path, options);

        const result = await createGetViewTool().run(ctx, {
            handle: 'q1', 
            view: 'demographics', 
            part: 'gender', 
        }) as any;

        expect(result.rows).toHaveLength(20);
        expect(result.other).toEqual({ count: 5, percent: 20 });
        expect(result).toMatchObject({ unit: 'Patienten', total: 25 });
        expect(emitted[0]).toMatchObject({ type: 'result', card: { kind: 'distribution', title: 'Geschlechterverteilung' } });
        expect(calls.some((call) => call.path.endsWith('/patient-matches') && call.options.query?.limit !== 0)).toBe(false);
        expect(JSON.stringify({ result, emitted })).not.toMatch(/patient-record|patientId|patientMatches/);
    });

    it('re-submits an expired query on the same handle and emits a fresh card', async () => {
        const { dip, calls } = viewFake(true);
        const { ctx, emitted } = seedContext(dip);
        const result = await createGetViewTool().run(ctx, {
            handle: 'q1', 
            view: 'demographics', 
            part: 'gender', 
        }) as any;

        expect(result.handle).toBe('q1');
        expect(ctx.state.queries.q1.queryId).toBe('query-new');
        expect(calls.some((call) => call.method === 'POST' && (call.body as any).criteria?.tumorEntities)).toBe(true);
        expect(emitted[0]).toMatchObject({
            type: 'query',
            card: {
                handle: 'q1', 
                queryId: 'query-new', 
                url: '/mtb/query/query-new/summary', 
            }, 
        });
        expect(emitted[1]).toMatchObject({ type: 'result', card: { queryId: 'query-new' } });
    });

    it('rejects unknown, cross-use-case, and zero-match handles', async () => {
        const { dip } = viewFake();
        const { ctx } = seedContext(dip);

        await expect(createGetViewTool().run(ctx, { handle: 'q9', view: 'demographics' })).rejects.toThrow(ToolError);
        ctx.state.queries.q1.useCase = 'rd';
        await expect(createGetViewTool().run(ctx, { handle: 'q1', view: 'demographics' })).rejects.toThrow('Unknown handle');
        ctx.state.queries.q1.useCase = 'mtb';
        ctx.state.queries.q1.count = 0;
        ctx.state.queries.q1.queryId = '';
        await expect(createGetViewTool().run(ctx, { handle: 'q1', view: 'demographics' })).rejects.toThrow('no matches');
    });

    it('reduces survival curves to median rows without patient data', async () => {
        const { dip, calls } = viewFake();
        const { ctx } = seedContext(dip);
        const result = await createGetViewTool().run(ctx, {
            handle: 'q1',
            view: 'survival-statistics',
            survival: { type: 'os', grouping: 'treatment-obtained' },
        }) as any;

        expect(result.rows).toEqual([
            ['Keine Therapie erhalten (mit Empfehlungen)', 616],
            ['Keine Therapie erhalten (ohne Empfehlungen)', 0],
        ]);
        expect(result.note).toContain('Median 0 = nicht erreicht');
        expect(calls.find((call) => call.path.endsWith('/survival-statistics'))?.options.query).toEqual({
            type: 'os',
            grouping: 'treatment-obtained',
        });
    });
});

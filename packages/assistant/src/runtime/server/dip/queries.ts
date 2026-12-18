import type { UseCase } from '../../shared/types';
import { DipError, ToolError } from '../errors';
import type { IDipClient, IQueryRecord } from '../types';
import {
    createQueryCard,
    criteriaWithDisplays,
    findMissingEchoDisplay,
    translateCriteria,
    validateCriteriaCodes,
    validateCriteriaShape,
} from './criteria';
import type { 
    IDipQuery, 
    IPatientMatchCollection, 
    IRunQueryResult, 
    QueryToolContext, 
    SimplifiedCriteria, 
} from './types';

const TOTAL_TTL_MS = 10 * 60 * 1000;
const totalLoads = new Map<UseCase, {
    expiresAt: number; 
    promise: Promise<number>; 
    value?: number 
}>();

function isStatus(error: unknown, status: number): boolean {
    return error instanceof DipError && error.status === status;
}

async function submit(ctx: QueryToolContext, criteria?: Record<string, unknown>): Promise<IDipQuery | undefined> {
    try {
        return await ctx.dip.post<IDipQuery>(`${ctx.useCase}/queries`, {
            mode: { code: 'local' },
            ...(criteria === undefined ? {} : { criteria }),
        }, { signal: ctx.signal });
    } catch (error) {
        if (isStatus(error, 404)) {
            return undefined;
        }

        throw error;
    }
}

async function count(ctx: QueryToolContext, queryId: string): Promise<number> {
    try {
        const result = await ctx.dip.get<IPatientMatchCollection>(`${ctx.useCase}/queries/${queryId}/patient-matches`, {
            query: { limit: 0 },
            signal: ctx.signal,
        });

        return result.size;
    } catch (error) {
        if (isStatus(error, 403)) {
            throw new ToolError(`The user lacks ${ctx.useCase}_result_summary_read. Ask an administrator to grant this permission before running aggregate queries.`);
        }

        throw error;
    }
}

async function loadTotal(ctx: QueryToolContext): Promise<number> {
    const query = await submit(ctx, ctx.useCase === 'rd' ? {} : undefined);

    if (!query) {
        throw new Error('The DIP denominator query returned no results');
    }

    try {
        return await count(ctx, query.id);
    } finally {
        await ctx.dip.delete(`${ctx.useCase}/queries/${query.id}`, { signal: ctx.signal });
    }
}

export async function getSiteTotal(ctx: QueryToolContext): Promise<number> {
    const cached = totalLoads.get(ctx.useCase);

    if (cached && cached.expiresAt > Date.now()) {
        return cached.promise;
    }

    const entry: {
        expiresAt: number; 
        promise: Promise<number>; 
        value?: number 
    } = {
        expiresAt: Date.now() + TOTAL_TTL_MS,
        promise: loadTotal(ctx),
    };

    totalLoads.set(ctx.useCase, entry);

    try {
        const total = await entry.promise;

        entry.value = total;

        return total;
    } catch (error) {
        if (totalLoads.get(ctx.useCase) === entry) {
            totalLoads.delete(ctx.useCase);
        }

        throw error;
    }
}

export function getCachedSiteTotal(useCase: UseCase): number | undefined {
    const cached = totalLoads.get(useCase);

    if (!cached || cached.expiresAt <= Date.now()) {
        return undefined;
    }

    return cached.value;
}

async function checkEcho(ctx: QueryToolContext, query: IDipQuery): Promise<void> {
    const missing = findMissingEchoDisplay(query.criteria);

    if (!missing) {
        return;
    }

    await ctx.dip.delete(`${ctx.useCase}/queries/${query.id}`, { signal: ctx.signal });

    throw new ToolError(`DIP did not recognise the code "${missing}" (its echo has no display). Call lookup_code and replace it with a valid code.`);
}

export async function executeQuery(ctx: QueryToolContext, criteria: SimplifiedCriteria): Promise<IRunQueryResult> {
    validateCriteriaShape(ctx.useCase, criteria);
    await validateCriteriaCodes(ctx as any, criteria);

    const translated = translateCriteria(ctx.useCase, criteria);
    const query = await submit(ctx, translated);
    const handle = `q${ctx.state.nextHandle++}`;

    if (!query) {
        const total = await getSiteTotal(ctx);
        const record: IQueryRecord = {
            handle,
            useCase: ctx.useCase,
            criteria,
            queryId: '',
            count: 0,
            total,
            updatedAt: Date.now(),
        };

        ctx.state.queries[handle] = record;

        const displayed = await criteriaWithDisplays(ctx as any, criteria);
        const card = createQueryCard(record, displayed, 600);

        record.statement = card.statement;
        ctx.emit({ type: 'query', card });

        return {
            handle, 
            count: 0, 
            total, 
            percent: 0,
            criteria: displayed, 
            statement: card.statement, 
        };
    }

    await checkEcho(ctx, query);

    let matchCount: number;
    let total: number;

    try {
        matchCount = await count(ctx, query.id);
        total = await getSiteTotal(ctx);
    } catch (error) {
        await ctx.dip.delete(`${ctx.useCase}/queries/${query.id}`, { signal: ctx.signal });

        throw error;
    }

    const record: IQueryRecord = {
        handle,
        useCase: ctx.useCase,
        criteria,
        queryId: query.id,
        count: matchCount,
        total,
        updatedAt: Date.now(),
    };

    ctx.state.queries[handle] = record;

    const displayed = await criteriaWithDisplays(ctx as any, criteria, query.criteria);
    const card = createQueryCard(record, displayed, query.expiresAfter);

    record.statement = card.statement;
    ctx.emit({ type: 'query', card });

    return {
        handle, 
        count: matchCount, 
        total, 
        percent: total > 0 ? matchCount / total * 100 : 0,
        criteria: displayed, 
        statement: card.statement, 
    };
}

export async function ensureLiveQuery(ctx: QueryToolContext, record: IQueryRecord): Promise<IDipQuery> {
    try {
        return await ctx.dip.get<IDipQuery>(`${ctx.useCase}/queries/${record.queryId}`, { signal: ctx.signal });
    } catch (error) {
        if (!isStatus(error, 404)) {
            throw error;
        }
    }

    const query = await submit(ctx, translateCriteria(ctx.useCase, record.criteria as SimplifiedCriteria));

    if (!query) {
        record.queryId = '';
        record.count = 0;
        record.updatedAt = Date.now();

        throw new ToolError(`The stored criteria for ${record.handle} no longer return any matches. Call run_query with revised criteria.`);
    }

    await checkEcho(ctx, query);
    record.queryId = query.id;
    record.count = await count(ctx, query.id);
    record.total = await getSiteTotal(ctx);
    record.updatedAt = Date.now();

    const displayed = await criteriaWithDisplays(ctx as any, record.criteria as SimplifiedCriteria, query.criteria);

    ctx.emit({ type: 'query', card: createQueryCard(record, displayed, query.expiresAfter) });

    return query;
}

export function resetQueryCaches(): void {
    totalLoads.clear();
}

export async function deleteQuery(dip: IDipClient, useCase: UseCase, queryId: string, signal?: AbortSignal): Promise<void> {
    await dip.delete(`${useCase}/queries/${queryId}`, { signal });
}

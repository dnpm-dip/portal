import type { UseCase } from '../../shared/types';
import { DipError, ToolError } from '../errors';
import type { IDipClient, IQueryRecord } from '../types';
import {
    canonicaliseCriteria,
    createQueryCard,
    criteriaWithDisplays,
    findMissingEchoDisplay,
    hasCriteria,
    isCoding,
    translateCriteria,
    validateCriteriaShape,
} from './criteria';
import type {
    ICoding,
    ICohortGroup,
    ICohortLabel,
    IDipQuery,
    IDisplayCoding,
    IPatientMatchCollection,
    IRunQueryResult,
    ISiteCohorts,
    QueryToolContext,
    SimplifiedCriteria,
} from './types';

const SITE_TTL_MS = 10 * 60 * 1000;
/** Shown in the error for an unknown cohort code; describe_data lists more. */
const MAX_LISTED_COHORTS = 30;

interface ISiteLoad<T> {
    expiresAt: number;
    promise: Promise<T>;
    value?: T;
}

/** Site totals by use case and cohort filter (see totalKey). */
const totalLoads = new Map<string, ISiteLoad<number>>();
/** Cohorts of the site (MTB or RD), by use case. */
const cohortLoads = new Map<string, ISiteLoad<ISiteCohorts>>();

function isStatus(error: unknown, status: number): boolean {
    return error instanceof DipError && error.status === status;
}

function totalKey(useCase: UseCase, cohorts?: string[]): string {
    return cohorts?.length ? `${useCase}:${[...cohorts].sort().join(',')}` : useCase;
}

/** The `cohort[code]` result filter of DIP: a patient matches when any of its cohorts has one of the codes. */
export function cohortQuery(cohorts?: string[]): Record<string, string> {
    return cohorts?.length ? { 'cohort[code]': cohorts.join(',') } : {};
}

/** Loads a site-wide value once per TTL. Concurrent callers share the load; a failed load is not kept. */
async function shared<T>(cache: Map<string, ISiteLoad<T>>, key: string, load: () => Promise<T>): Promise<T> {
    const cached = cache.get(key);

    if (cached && cached.expiresAt > Date.now()) {
        return cached.promise;
    }

    const entry: ISiteLoad<T> = { expiresAt: Date.now() + SITE_TTL_MS, promise: load() };

    cache.set(key, entry);

    try {
        const value = await entry.promise;

        entry.value = value;

        return value;
    } catch (error) {
        if (cache.get(key) === entry) {
            cache.delete(key);
        }

        throw error;
    }
}

function cachedValue<T>(cache: Map<string, ISiteLoad<T>>, key: string): T | undefined {
    const cached = cache.get(key);

    if (!cached || cached.expiresAt <= Date.now()) {
        return undefined;
    }

    return cached.value;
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

/** The body criteria of a query; without criteria (cohort filter only) MTB submits none and RD `{}`, like the denominator query. */
function submittedCriteria(useCase: UseCase, criteria: SimplifiedCriteria): Record<string, unknown> | undefined {
    if (hasCriteria(criteria)) {
        return translateCriteria(useCase, criteria);
    }

    return useCase === 'rd' ? {} : undefined;
}

async function count(ctx: QueryToolContext, queryId: string, cohorts?: string[]): Promise<number> {
    try {
        const result = await ctx.dip.get<IPatientMatchCollection>(`${ctx.useCase}/queries/${queryId}/patient-matches`, {
            query: { limit: 0, ...cohortQuery(cohorts) },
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

/**
 * Runs `read` on a new local query without criteria (all patients of the site) and deletes it afterwards.
 * Shared by concurrent callers, so one user's cancel must not fail the others (the client timeout still applies).
 */
async function withSiteQuery<T>(ctx: QueryToolContext, read: (detached: QueryToolContext, queryId: string) => Promise<T>): Promise<T> {
    const detached = { ...ctx, signal: new AbortController().signal };
    const query = await submit(detached, ctx.useCase === 'rd' ? {} : undefined);

    if (!query) {
        throw new Error('The DIP denominator query returned no results');
    }

    try {
        return await read(detached, query.id);
    } finally {
        await ctx.dip.delete(`${ctx.useCase}/queries/${query.id}`).catch(() => undefined);
    }
}

/** All patients of the site, or with `cohorts` all patients of those cohorts. */
export async function getSiteTotal(ctx: QueryToolContext, cohorts?: string[]): Promise<number> {
    return shared(totalLoads, totalKey(ctx.useCase, cohorts), () => withSiteQuery(ctx, (detached, queryId) => count(detached, queryId, cohorts)));
}

/** The site total, or undefined when it cannot be loaded: a count stays valid without its denominator. */
async function siteTotalIfKnown(ctx: QueryToolContext, cohorts?: string[]): Promise<number | undefined> {
    try {
        return await getSiteTotal(ctx, cohorts);
    } catch {
        return undefined;
    }
}

export function getCachedSiteTotal(useCase: UseCase, cohorts?: string[]): number | undefined {
    return cachedValue(totalLoads, totalKey(useCase, cohorts));
}

function toDisplayCoding(coding: ICoding): IDisplayCoding {
    return { code: coding.code, display: coding.display || coding.code };
}

/**
 * The cohorts grouped by DIP's group mapping (`groups` of the cohort filter), sorted by group code;
 * a cohort the mapping does not list is a group of its own. Undefined when DIP sends no mapping or
 * the mapping groups nothing (every cohort a group of its own, as with an empty catalogue).
 */
function groupCohorts(cohorts: IDisplayCoding[], mapping: unknown): ICohortGroup[] | undefined {
    if (!Array.isArray(mapping)) {
        return undefined;
    }

    const groupOf = new Map<string, IDisplayCoding>();

    for (const item of mapping as { group?: unknown, cohorts?: unknown }[]) {
        if (!isCoding(item?.group) || !Array.isArray(item.cohorts)) {
            continue;
        }

        for (const cohort of item.cohorts) {
            if (isCoding(cohort) && !groupOf.has(cohort.code)) {
                groupOf.set(cohort.code, toDisplayCoding(item.group));
            }
        }
    }

    const groups = new Map<string, ICohortGroup>();

    for (const cohort of cohorts) {
        const group = groupOf.get(cohort.code) ?? cohort;
        const entry = groups.get(group.code) ?? { ...group, cohorts: [] };

        entry.cohorts.push(cohort);
        groups.set(group.code, entry);
    }

    const grouped = groups.values().toArray().sort((a, b) => a.code.localeCompare(b.code));
    const ownGroups = grouped.every((group) => group.cohorts.length === 1 && group.cohorts[0]?.code === group.code);

    return ownGroups ? undefined : grouped;
}

/** The cohorts of the use case present at this site (DIP's cohort filter of a query without criteria) sorted by code, and their groups. */
export async function getSiteCohortCatalog(ctx: QueryToolContext): Promise<ISiteCohorts> {
    return shared(cohortLoads, ctx.useCase, () => withSiteQuery(ctx, async (detached, queryId) => {
        const filter = await detached.dip.get<{ code?: ICoding[], groups?: unknown }>(
            `${ctx.useCase}/queries/${queryId}/filters/cohort`,
            { signal: detached.signal },
        );
        const cohorts = (Array.isArray(filter?.code) ? filter.code : [])
            .filter(isCoding)
            .map(toDisplayCoding)
            .sort((a, b) => a.code.localeCompare(b.code));
        const groups = groupCohorts(cohorts, filter?.groups);

        return groups ? { cohorts, groups } : { cohorts };
    }));
}

/** The cohorts of the use case present at this site, sorted by code. */
export async function getSiteCohorts(ctx: QueryToolContext): Promise<IDisplayCoding[]> {
    return (await getSiteCohortCatalog(ctx)).cohorts;
}

/** A group in an error message: `code (display)` for a cohort, `code (group display, n cohorts)` for a group. */
function describeGroup(group: ICohortGroup): string {
    const [first] = group.cohorts;

    return group.cohorts.length === 1 && first?.code === group.code ?
        `${first.code} (${first.display})` :
        `${group.code} (group ${group.display}, ${group.cohorts.length} cohort${group.cohorts.length > 1 ? 's' : ''})`;
}

/**
 * Checks the codes against the cohorts of the site and returns the cohorts with display names, and a label per
 * code for the card. A group code (DIP sends cohort groups) stands for all cohorts of the group and keeps one
 * label; a cohort code wins over a group code.
 */
async function resolveCohorts(ctx: QueryToolContext, codes: string[]): Promise<{ cohorts: IDisplayCoding[], labels: ICohortLabel[] }> {
    let site: ISiteCohorts;

    try {
        site = await getSiteCohortCatalog(ctx);
    } catch (error) {
        if (error instanceof DipError && (error.status === 404 || error.status >= 500)) {
            throw new ToolError(`The cohorts of this site could not be loaded (HTTP ${error.status}); this DIP backend may not support cohort filters. Answer without cohorts or call cannot_answer.`);
        }

        throw error;
    }

    const known = new Map(site.cohorts.map((cohort) => [cohort.code, cohort]));
    const groups = new Map((site.groups ?? []).map((group) => [group.code, group]));
    const unknown = codes.filter((code) => !known.has(code) && !groups.has(code));

    if (unknown.length > 0) {
        const quoted = unknown.map((code) => `"${code}"`).join(', ');
        const listed = site.groups ?
            `Cohorts and cohort groups at this site: ${site.groups.slice(0, MAX_LISTED_COHORTS).map(describeGroup).join(', ')}.` :
            `Cohorts at this site: ${site.cohorts.slice(0, MAX_LISTED_COHORTS).map((cohort) => `${cohort.code} (${cohort.display})`).join(', ')}.`;
        const hint = site.groups ? 'Use these codes; a group code stands for all cohorts of the group (describe_data lists them).' : 'Use these codes.';

        throw new ToolError(`Unknown cohort code${unknown.length > 1 ? 's' : ''} ${quoted}. ${site.cohorts.length > 0 ? listed : 'This site has no cohorts.'} ${hint}`);
    }

    const resolved = new Map<string, IDisplayCoding>();
    const labels: ICohortLabel[] = [];

    for (const code of codes) {
        const group = known.has(code) ? undefined : groups.get(code)!;
        const cohorts = group ? group.cohorts : [known.get(code)!];

        labels.push(group && cohorts.length > 1 ? {
            code,
            display: group.display,
            size: cohorts.length,
        } : cohorts[0]!);

        for (const cohort of cohorts) {
            resolved.set(cohort.code, cohort);
        }
    }

    return { cohorts: resolved.values().toArray(), labels };
}

/** Display names for a stored cohort filter; a code stands for itself when the site list cannot be loaded. */
async function cohortDisplays(ctx: QueryToolContext, codes?: string[]): Promise<IDisplayCoding[]> {
    if (!codes?.length) {
        return [];
    }

    const site = await getSiteCohorts(ctx).catch(() => [] as IDisplayCoding[]);

    return codes.map((code) => site.find((cohort) => cohort.code === code) ?? { code, display: code });
}

/** With criteria, a cohort-filtered query is put in relation to all patients of those cohorts; without, to the site. */
function totalOf(ctx: QueryToolContext, criteria: SimplifiedCriteria, cohorts?: string[]): Promise<number | undefined> {
    return siteTotalIfKnown(ctx, hasCriteria(criteria) ? cohorts : undefined);
}

async function checkEcho(ctx: QueryToolContext, query: IDipQuery): Promise<void> {
    const missing = findMissingEchoDisplay(query.criteria);

    if (!missing) {
        return;
    }

    await ctx.dip.delete(`${ctx.useCase}/queries/${query.id}`).catch(() => undefined);

    throw new ToolError(`DIP did not recognise the code "${missing}" (its echo has no display). Call lookup_code and replace it with a valid code.`);
}

function percentOf(count: number, total: number | undefined): { percent?: number } {
    return total ? { percent: count / total * 100 } : {};
}

/** Sends the record's latest card and keeps its statement for later turns' prompts. */
async function emitCard(ctx: QueryToolContext, record: IQueryRecord, query?: IDipQuery) {
    const displayed = await criteriaWithDisplays(ctx as any, record.criteria as SimplifiedCriteria, query?.criteria);
    const card = createQueryCard(record, displayed, query?.expiresAfter ?? 600, record.cohortLabels ?? await cohortDisplays(ctx, record.cohorts));

    record.statement = card.statement;
    ctx.emit({ type: 'query', card });

    return { card, displayed };
}

/** What count and total mean under a cohort filter, for the model. */
function cohortNote(useCase: UseCase, criteria: SimplifiedCriteria, cohorts: IDisplayCoding[]): string | undefined {
    if (cohorts.length === 0) {
        return undefined;
    }

    const unit = useCase === 'mtb' ? 'patients' : 'cases';
    const one = useCase === 'mtb' ? 'a patient' : 'a case';

    return hasCriteria(criteria) ?
        `count and total cover only ${unit} of the cohort filter: total is the number of ${unit} in these cohorts at this site, and percent refers to it.` :
        `count is the number of ${unit} in these cohorts (${one} in several of them counts once); total and percent refer to all ${unit} of the site.`;
}

/** `cohortCodes`: cohort result filter (MTB and RD), sent with the count, the total and every view; criteria may then be empty. */
export async function executeQuery(ctx: QueryToolContext, input: SimplifiedCriteria, cohortCodes: string[] = []): Promise<IRunQueryResult> {
    const requested = [...new Set(cohortCodes)];

    validateCriteriaShape(ctx.useCase, input, requested.length > 0);

    // Group codes are expanded to the codes of their cohorts; the card keeps the group.
    const { cohorts, labels } = requested.length > 0 ? await resolveCohorts(ctx, requested) : { cohorts: [], labels: [] };
    const codes = cohorts.map((cohort) => cohort.code);
    const filter = codes.length > 0 ? { cohorts: codes, cohortLabels: labels } : {};
    const criteria = await canonicaliseCriteria(ctx, input);
    const query = await submit(ctx, submittedCriteria(ctx.useCase, criteria));
    const handle = `q${ctx.state.nextHandle++}`;
    const note = cohortNote(ctx.useCase, criteria, cohorts);

    if (!query) {
        const total = await totalOf(ctx, criteria, codes);
        const record: IQueryRecord = {
            handle,
            useCase: ctx.useCase,
            criteria,
            ...filter,
            queryId: '',
            count: 0,
            total,
            updatedAt: Date.now(),
        };

        ctx.state.queries[handle] = record;

        const { card, displayed } = await emitCard(ctx, record);

        return {
            handle,
            count: 0,
            total,
            ...percentOf(0, total),
            criteria: displayed,
            ...(cohorts.length > 0 ? { cohorts } : {}),
            statement: card.statement,
            ...(note ? { note } : {}),
        };
    }

    await checkEcho(ctx, query);

    let matchCount: number;

    try {
        matchCount = await count(ctx, query.id, codes);
    } catch (error) {
        await ctx.dip.delete(`${ctx.useCase}/queries/${query.id}`).catch(() => undefined);

        throw error;
    }

    const total = await totalOf(ctx, criteria, codes);
    const record: IQueryRecord = {
        handle,
        useCase: ctx.useCase,
        criteria,
        ...filter,
        queryId: query.id,
        count: matchCount,
        total,
        updatedAt: Date.now(),
    };

    ctx.state.queries[handle] = record;

    const { card, displayed } = await emitCard(ctx, record, query);

    return {
        handle,
        count: matchCount,
        total,
        ...percentOf(matchCount, total),
        criteria: displayed,
        ...(cohorts.length > 0 ? { cohorts } : {}),
        statement: card.statement,
        ...(note ? { note } : {}),
    };
}

/**
 * Makes sure the record's DIP session exists and re-sends its card with the renewed expiry.
 * An expired session is re-created from the stored criteria (validated again) and cohort filter; when
 * that finds nothing, the record becomes a zero-match record with its card, and a ToolError follows.
 */
export async function ensureLiveQuery(ctx: QueryToolContext, record: IQueryRecord): Promise<IDipQuery> {
    let live: IDipQuery | undefined;

    try {
        live = await ctx.dip.get<IDipQuery>(`${ctx.useCase}/queries/${record.queryId}`, { signal: ctx.signal });
    } catch (error) {
        if (!isStatus(error, 404)) {
            throw error;
        }
    }

    if (live) {
        await emitCard(ctx, record, live);

        return live;
    }

    const criteria = await canonicaliseCriteria(ctx, record.criteria as SimplifiedCriteria);
    const query = await submit(ctx, submittedCriteria(ctx.useCase, criteria));

    record.criteria = criteria;

    if (!query) {
        record.queryId = '';
        record.count = 0;
        record.total = await totalOf(ctx, criteria, record.cohorts);
        record.updatedAt = Date.now();
        await emitCard(ctx, record);

        throw new ToolError(`The stored criteria for ${record.handle} no longer return any matches. Call run_query with revised criteria.`);
    }

    await checkEcho(ctx, query);
    record.queryId = query.id;
    record.count = await count(ctx, query.id, record.cohorts);
    record.total = await totalOf(ctx, criteria, record.cohorts);
    record.updatedAt = Date.now();
    await emitCard(ctx, record, query);

    return query;
}

export function resetQueryCaches(): void {
    totalLoads.clear();
    cohortLoads.clear();
}

export async function deleteQuery(dip: IDipClient, useCase: UseCase, queryId: string, signal?: AbortSignal): Promise<void> {
    await dip.delete(`${useCase}/queries/${queryId}`, { signal });
}

import type { ITableCard, UseCase } from '../../shared/types';
import {
    coding,
    label,
    prune,
    shortId,
    summarizeRecord,
} from '../dip/patients';
import { DipError, ToolError } from '../errors';
import type { IPatientRef, ITool, IToolContext } from '../types';
import { findPatientSchema, patientRecordSchema, similarPatientsSchema } from './schemas';

/*
 * Care-mode tools: single patients of this site. They run with the user's own token, so the DIP backend
 * enforces `{uc}_patient_record_read`, `{uc}_patient_directory_read` and `{uc}_similarity_search` again.
 */

type Json = Record<string, any>;

/** DIP query sessions expire 10 minutes after their last use; renew a little earlier. */
const SESSION_MAX_IDLE_MS = 8 * 60 * 1000;
const LABELS: Record<string, string> = {
    HIGH: 'hoch',
    MEDIUM: 'mittel',
    LOW: 'gering',
    NONE: 'keine',
};

function isStatus(error: unknown, status: number): boolean {
    return error instanceof DipError && error.status === status;
}

function unit(useCase: UseCase): string {
    return useCase === 'mtb' ? 'Patienten' : 'Fälle';
}

function text(value: unknown): string | undefined {
    return value && typeof value === 'object' ? coding(value as Json) : value as string | undefined;
}

function permissionError(ctx: IToolContext, error: unknown, permissions: string): unknown {
    return isStatus(error, 403) ?
        new ToolError(`The DIP backend refused access: the user lacks ${permissions}. Tell the user; do not retry.`) :
        error;
}

async function openSession(ctx: IToolContext): Promise<string> {
    let query: { id: string };

    try {
        query = await ctx.dip.post<{ id: string }>(`${ctx.useCase}/queries`, { mode: { code: 'local' } }, { signal: ctx.signal });
    } catch (e) {
        if (isStatus(e, 404)) {
            throw new ToolError('This site has no patients in this use case.');
        }

        throw permissionError(ctx, e, `${ctx.useCase}_query_submit`);
    }

    const previous = ctx.state.careSession;

    if (previous) {
        ctx.dip.delete(`${ctx.useCase}/queries/${previous.queryId}`).catch(() => undefined);
    }

    ctx.state.careSession = { queryId: query.id, openedAt: Date.now() };

    return query.id;
}

/** Runs `call` in the conversation's local query without criteria; renews it once when DIP has expired it. */
async function inSession<T>(ctx: IToolContext, call: (queryId: string) => Promise<T>): Promise<T> {
    const current = ctx.state.careSession;
    const stale = !current || Date.now() - current.openedAt > SESSION_MAX_IDLE_MS;
    let queryId = stale ? await openSession(ctx) : current.queryId;
    let result: T;

    try {
        result = await call(queryId);
    } catch (e) {
        if (stale || !isStatus(e, 404)) {
            throw e;
        }

        queryId = await openSession(ctx);
        result = await call(queryId);
    }

    ctx.state.careSession = { queryId, openedAt: Date.now() };

    return result;
}

function remember(ctx: IToolContext, id: string, code?: string): IPatientRef {
    const patients = ctx.state.patients ?? {};

    ctx.state.patients = patients;

    const known = Object.values(patients).find((ref) => ref.id === id);

    if (known) {
        return known;
    }

    const next = ctx.state.nextPatient ?? 1;
    const ref: IPatientRef = {
        handle: `p${next}`,
        id,
        shortId: code || shortId(id),
    };

    ctx.state.nextPatient = next + 1;
    patients[ref.handle] = ref;

    return ref;
}

function resolve(ctx: IToolContext, handle: string): IPatientRef {
    const ref = ctx.state.patients?.[handle];

    if (!ref) {
        throw new ToolError(`Unknown patient ${handle}. Call find_patient first; only patients a tool returned in this conversation can be used.`);
    }

    return ref;
}

function tableCard(ctx: IToolContext, card: Pick<ITableCard, 'view' | 'title' | 'columns' | 'rows' | 'note'>): ITableCard {
    return {
        kind: 'table',
        useCase: ctx.useCase,
        handle: 'patients',
        queryId: '',
        unit: unit(ctx.useCase),
        ...card,
    };
}

export function createFindPatientTool(): ITool {
    return {
        name: 'find_patient',
        label: 'Patient suchen',
        description: [
            'Care mode. Finds patients of this site by pseudonym, pseudonym prefix (8+ characters) or 6-character short code.',
            'Returns at most 10 matches with a handle (p1, ...) for the other patient tools, the short code, sex, age,',
            'vital status, main diagnosis and the date of the last board decision. Short codes are not unique.',
        ].join(' '),
        schema: findPatientSchema,
        async run(ctx, args: { id: string }) {
            let result: { size: number; entries?: Json[] };

            try {
                result = await inSession(ctx, (queryId) => ctx.dip.post(
                    `${ctx.useCase}/queries/${queryId}/patient-directory:lookup`,
                    { id: args.id },
                    { signal: ctx.signal },
                ));
            } catch (e) {
                throw permissionError(ctx, e, `${ctx.useCase}_patient_directory_read and ${ctx.useCase}_patient_record_read`);
            }

            const entries = result.entries ?? [];
            const patients = entries.map((entry) => {
                const ref = remember(ctx, entry.id, entry.shortId);

                return prune({
                    patient: ref.handle,
                    shortId: ref.shortId,
                    shortIdShared: entry.shortIdShared || undefined,
                    sex: label(entry.gender),
                    age: entry.age?.value,
                    vitalStatus: label(entry.vitalStatus),
                    mainDiagnosis: text(entry.mainDiagnosis),
                    lastBoardDecision: entry.lastBoardDecision,
                    solved: entry.solved,
                });
            });

            if (patients.length > 0) {
                ctx.emit({
                    type: 'result',
                    card: tableCard(ctx, {
                        view: 'patient-directory',
                        title: 'Gefundene Patienten',
                        columns: ['Kürzel', 'Geschlecht', 'Alter', 'Hauptdiagnose', 'Letzter Beschluss'],
                        rows: patients.map((p) => [p.shortId, p.sex ?? '', p.age ?? '', p.mainDiagnosis ?? '', p.lastBoardDecision ?? '']),
                        note: result.size > patients.length ? `${result.size} Treffer, die ersten ${patients.length} gezeigt.` : undefined,
                    }),
                });
            }

            let note: string | undefined;

            if (result.size === 0) {
                note = 'No patient of this site matches. Ask the user to check the code; do not guess.';
            } else if (result.size > 1) {
                note = 'Several patients match. List them by short code, sex, age and main diagnosis and ask which one is meant; do not pick one.';
            }

            return prune({
                matches: result.size, 
                patients, 
                note, 
            });
        },
        summarize: (result) => {
            const { matches } = result as { matches: number };

            return matches === 1 ? '1 Treffer' : `${matches} Treffer`;
        },
    };
}

export function createPatientRecordTool(): ITool {
    return {
        name: 'get_patient_record',
        label: 'Patientenakte lesen',
        description: [
            'Care mode. Returns a compact summary of one patient\'s DIP record: diagnoses, histology, molecular findings',
            '(variants, TMB, MSI), board recommendations, therapies and responses (MTB), or diagnoses, HPO terms,',
            'variants and board recommendations (RD). Absent sections were not documented.',
        ].join(' '),
        schema: patientRecordSchema,
        async run(ctx, args: { patient: string }) {
            const ref = resolve(ctx, args.patient);
            let record: Json;

            try {
                record = await inSession(ctx, (queryId) => ctx.dip.get<Json>(
                    `${ctx.useCase}/queries/${queryId}/patient-record/${encodeURIComponent(ref.id)}`,
                    { signal: ctx.signal },
                ));
            } catch (e) {
                if (isStatus(e, 404)) {
                    throw new ToolError('This patient\'s record is not available in the local data.');
                }

                throw permissionError(ctx, e, `${ctx.useCase}_patient_record_read`);
            }

            return {
                patient: ref.handle,
                shortId: ref.shortId,
                ...summarizeRecord(ctx.useCase, record),
            };
        },
        summarize: (result) => `Akte ${(result as { shortId: string }).shortId}`,
    };
}

function candidateSummary(summary: Json = {}) {
    const recommendation = summary.lastRecommendation;
    const best = summary.bestResponse;

    return prune({
        age: summary.ageYears ?? summary.ageBand,
        sex: label(summary.sex),
        vitalStatus: label(summary.vitalStatus),
        mainDiagnosis: text(summary.mainDiagnosis),
        diagnoses: Array.isArray(summary.diagnoses) ? summary.diagnoses.map(text) : undefined,
        verificationStatus: text(summary.verificationStatus),
        genes: summary.genes,
        lastRecommendation: recommendation ? {
            issuedOn: recommendation.issuedOn,
            drugs: Array.isArray(recommendation.medications) ? recommendation.medications.map(text).join(' + ') : undefined,
            evidence: text(recommendation.levelOfEvidence),
        } : undefined,
        bestResponse: best ? `${text(best.response) ?? ''} (${best.date ?? ''})` : undefined,
    });
}

function round(value: unknown, digits: number): number | undefined {
    return typeof value === 'number' ? Number(value.toFixed(digits)) : undefined;
}

export function createSimilarPatientsTool(): ITool {
    return {
        name: 'find_similar_patients',
        label: 'Ähnliche Patienten suchen',
        description: [
            'Care mode. Finds patients of this site similar to one patient (DIP similarity search, standard measure),',
            'ranked by similarity with label (hoch/mittel/gering), score, the matching features and a short summary',
            '(diagnosis, last recommendation, best response). Each similar patient gets a handle for get_patient_record.',
        ].join(' '),
        schema: similarPatientsSchema,
        async run(ctx, args: { patient: string; limit?: number | null }) {
            const ref = resolve(ctx, args.patient);
            let result: Json;

            try {
                result = await ctx.dip.post<Json>(`${ctx.useCase}/similarity/searches`, {
                    contract: 'v0.3',
                    useCase: ctx.useCase.toUpperCase(),
                    indexPatientId: ref.id,
                    parameters: { measure: 'STANDARD' },
                    limit: args.limit ?? 10,
                }, { signal: ctx.signal });
            } catch (e) {
                if (isStatus(e, 404)) {
                    throw new ToolError('Similarity search is not available for this patient at this site (the feature is off or the patient is not indexed).');
                }

                if (isStatus(e, 503)) {
                    throw new ToolError('The similarity index is still being built. Tell the user to try again in a few minutes.');
                }

                throw permissionError(ctx, e, `${ctx.useCase}_similarity_search`);
            }

            const rows = (result.results ?? []) as Json[];
            const patients = rows.filter((row) => row.patientId && row.patientId !== ref.id).map((row) => {
                const candidate = remember(ctx, row.patientId);
                const matches = (row.modalities ?? []).flatMap((m: Json) => m.rowItems?.matches ?? []);

                return prune({
                    patient: candidate.handle,
                    shortId: candidate.shortId,
                    rank: row.rank,
                    similarity: LABELS[row.label] ?? row.label,
                    score: round(row.S, 3),
                    coverage: round(row.C, 2),
                    reasons: (row.rowItems?.notes ?? []).map((n: Json) => n.text),
                    matches: matches.slice(0, 8).map((m: Json) => `${m.display}: ${m.relation}`),
                    summary: candidateSummary(row.summary),
                });
            });

            if (patients.length > 0) {
                ctx.emit({
                    type: 'result',
                    card: tableCard(ctx, {
                        view: 'similarity',
                        title: `Ähnlich zu ${ref.shortId}`,
                        columns: ['Rang', 'Kürzel', 'Ähnlichkeit', 'Score', 'Diagnose', 'Alter'],
                        rows: patients.map((p) => [
                            p.rank ?? '',
                            p.shortId,
                            p.similarity ?? '',
                            p.score ?? '',
                            p.summary?.mainDiagnosis ?? p.summary?.diagnoses?.[0] ?? '',
                            p.summary?.age ?? '',
                        ]),
                        note: 'DIP-Ähnlichkeitssuche, Standardmaß. Kürzel sind nicht eindeutig.',
                    }),
                });
            }

            return prune({
                indexPatient: ref.shortId,
                checked: result.counts?.checked,
                eligible: result.counts?.eligible,
                returned: patients.length,
                patients,
                warnings: (result.warnings ?? []).map(text),
            });
        },
        summarize: (result) => `${(result as { returned: number }).returned} ähnliche`,
    };
}

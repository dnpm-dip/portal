import type { ICriterionChip, IQueryCard } from '../../shared/types';
import { ToolError } from '../errors';
import type { IQueryRecord, IToolContext } from '../types';
import { 
    CATALOG_URIS, 
    RD_DIAGNOSIS_URIS, 
    getCatalogEntry, 
    hasCode, 
} from '../catalog';
import type {
    ICoding,
    IDisplayCoding,
    IMTBCriteria,
    IRDCriteria,
    SimplifiedCriteria,
} from './types';

const RECIST_LABELS: Record<string, string> = {
    CR: 'Complete Response',
    PR: 'Partial Response',
    MR: 'Mixed Response',
    SD: 'Stable Disease',
    PD: 'Progressive Disease',
    NA: 'Not Assessable',
};

function nonEmpty(criteria: SimplifiedCriteria): boolean {
    if ('genes' in criteria || 'drugs' in criteria || 'morphologies' in criteria || 'responses' in criteria) {
        const mtb = criteria as IMTBCriteria;

        return Boolean(
            mtb.diagnoses?.length || mtb.morphologies?.length || mtb.genes?.items.length ||
            mtb.drugs?.items.length || mtb.responses?.length,
        );
    }

    const rd = criteria as IRDCriteria;

    return Boolean(rd.diagnoses?.length || rd.hpo?.length || rd.variants?.length);
}

export function validateCriteriaShape(useCase: 'mtb' | 'rd', criteria: SimplifiedCriteria): void {
    if (!nonEmpty(criteria)) {
        throw new ToolError(`At least one non-empty ${useCase.toUpperCase()} criterion is required. Add a diagnosis, ${useCase === 'mtb' ? 'morphology, gene alteration, medication, or response' : 'HPO term, or variant'}.`);
    }

    if (useCase === 'rd') {
        for (const [index, variant] of ((criteria as IRDCriteria).variants ?? []).entries()) {
            if (!variant.gene && !variant.cDNAChange && !variant.gDNAChange && !variant.proteinChange) {
                throw new ToolError(`Variant ${index + 1} is empty. Add a gene, cDNAChange, gDNAChange, or proteinChange.`);
            }
        }
    }
}

async function checkCode(ctx: IToolContext, system: Parameters<typeof hasCode>[1], code: string): Promise<void> {
    if (!await hasCode(ctx.dip, system, code)) {
        throw new ToolError(`Unknown ${system} code "${code}". Call lookup_code with system "${system}" and choose a listed code.`);
    }
}

export async function validateCriteriaCodes(ctx: IToolContext, criteria: SimplifiedCriteria): Promise<void> {
    if (ctx.useCase === 'mtb') {
        const mtb = criteria as IMTBCriteria;

        for (const code of mtb.diagnoses ?? []) {
            await checkCode(ctx, 'icd10gm', code);
        }

        for (const code of mtb.morphologies ?? []) {
            await checkCode(ctx, 'icdo3m', code);
        }

        for (const item of mtb.genes?.items ?? []) {
            await checkCode(ctx, 'hgnc', item.gene);

            if (item.partner) {
                await checkCode(ctx, 'hgnc', item.partner);
            }
        }

        for (const code of mtb.drugs?.items ?? []) {
            await checkCode(ctx, 'atc', code);
        }

        return;
    }

    const rd = criteria as IRDCriteria;

    for (const diagnosis of rd.diagnoses ?? []) {
        await checkCode(ctx, diagnosis.system, diagnosis.code);
    }

    for (const code of rd.hpo ?? []) {
        await checkCode(ctx, 'hpo', code);
    }

    for (const variant of rd.variants ?? []) {
        if (variant.gene) {
            await checkCode(ctx, 'hgnc', variant.gene);
        }
    }
}

export function translateCriteria(useCase: 'mtb' | 'rd', criteria: SimplifiedCriteria): Record<string, unknown> {
    if (useCase === 'rd') {
        const rd = criteria as IRDCriteria;

        return {
            ...(rd.diagnoses?.length ? { diagnoses: rd.diagnoses.map(({ system, code }) => ({ code, system: RD_DIAGNOSIS_URIS[system] })) } : {}),
            ...(rd.hpo?.length ? { hpoTerms: rd.hpo.map((code) => ({ code })) } : {}),
            ...(rd.variants?.length ? {
                variants: rd.variants.map((variant) => ({
                    ...(variant.gene ? { gene: { code: variant.gene } } : {}),
                    ...(variant.cDNAChange ? { cDNAChange: variant.cDNAChange } : {}),
                    ...(variant.gDNAChange ? { gDNAChange: variant.gDNAChange } : {}),
                    ...(variant.proteinChange ? { proteinChange: variant.proteinChange } : {}),
                })),
            } : {}),
        };
    }

    const mtb = criteria as IMTBCriteria;

    return {
        ...(mtb.diagnoses?.length ? { tumorEntities: mtb.diagnoses.map((code) => ({ code, system: CATALOG_URIS.icd10gm })) } : {}),
        ...(mtb.morphologies?.length ? { tumorMorphologies: mtb.morphologies.map((code) => ({ code, system: CATALOG_URIS.icdo3m })) } : {}),
        ...(mtb.genes?.items.length ? {
            geneAlterations: {
                operator: mtb.genes.operator,
                items: mtb.genes.items.map((item) => ({
                    gene: { code: item.gene, system: CATALOG_URIS.hgnc },
                    ...(item.type ? {
                        alteration: {
                            ...(item.type === 'SNV' ? {
                                ...(item.proteinChange ? { proteinChange: item.proteinChange } : {}),
                                ...(item.dnaChange ? { dnaChange: item.dnaChange } : {}),
                            } : {}),
                            ...(item.type === 'CNV' && item.copyNumber?.length ? { copyNumberType: item.copyNumber.map((code) => ({ code })) } : {}),
                            ...(item.type === 'Fusion' && item.partner ? { partner: { code: item.partner, system: CATALOG_URIS.hgnc } } : {}),
                            type: item.type,
                        },
                    } : {}),
                    ...(item.supporting === undefined ? {} : { supporting: item.supporting }),
                })),
            },
        } : {}),
        ...(mtb.drugs?.items.length ? {
            medication: {
                operator: mtb.drugs.operator,
                items: mtb.drugs.items.map((code) => ({ code, system: CATALOG_URIS.atc })),
                ...(mtb.drugs.usage?.length ? { usage: mtb.drugs.usage.map((code) => ({ code })) } : {}),
            },
        } : {}),
        ...(mtb.responses?.length ? { responses: mtb.responses.map((code) => ({ code })) } : {}),
    };
}

export function findMissingEchoDisplay(criteria: Record<string, unknown> | undefined): string | undefined {
    if (!criteria) {
        return undefined;
    }

    const visit = (value: unknown): string | undefined => {
        if (Array.isArray(value)) {
            for (const item of value) {
                const missing = visit(item);

                if (missing) {
                    return missing;
                }
            }

            return undefined;
        }

        if (!value || typeof value !== 'object') {
            return undefined;
        }

        const record = value as Record<string, unknown>;

        if (typeof record.code === 'string' && typeof record.display !== 'string') {
            return record.code;
        }

        for (const nested of Object.values(record)) {
            const missing = visit(nested);

            if (missing) {
                return missing;
            }
        }

        return undefined;
    };

    return visit(criteria);
}

function echoDisplays(criteria: Record<string, unknown> | undefined): Map<string, string> {
    const result = new Map<string, string>();
    const visit = (value: unknown) => {
        if (Array.isArray(value)) {
            value.forEach(visit);
        } else if (value && typeof value === 'object') {
            const record = value as Record<string, unknown>;

            if (typeof record.code === 'string' && typeof record.display === 'string') {
                result.set(record.code, record.display);
            }

            Object.values(record).forEach(visit);
        }
    };

    visit(criteria);

    return result;
}

async function display(ctx: IToolContext, system: Parameters<typeof hasCode>[1], code: string, echoed: Map<string, string>): Promise<IDisplayCoding> {
    const known = echoed.get(code) ?? (await getCatalogEntry(ctx.dip, system, code))?.display ?? code;

    return { code, display: known };
}

export async function criteriaWithDisplays(
    ctx: IToolContext,
    criteria: SimplifiedCriteria,
    echo?: Record<string, unknown>,
): Promise<unknown> {
    const displays = echoDisplays(echo);

    if (ctx.useCase === 'rd') {
        const rd = criteria as IRDCriteria;

        return {
            ...(rd.diagnoses?.length ? {
                diagnoses: await Promise.all(rd.diagnoses.map(async (item) => ({
                    ...item,
                    ...(await display(ctx, item.system, item.code, displays)),
                }))),
            } : {}),
            ...(rd.hpo?.length ? { hpo: await Promise.all(rd.hpo.map((code) => display(ctx, 'hpo', code, displays))) } : {}),
            ...(rd.variants?.length ? {
                variants: await Promise.all(rd.variants.map(async (variant) => ({
                    ...variant,
                    ...(variant.gene ? { gene: await display(ctx, 'hgnc', variant.gene, displays) } : {}),
                }))),
            } : {}),
        };
    }

    const mtb = criteria as IMTBCriteria;

    return {
        ...(mtb.diagnoses?.length ? { diagnoses: await Promise.all(mtb.diagnoses.map((code) => display(ctx, 'icd10gm', code, displays))) } : {}),
        ...(mtb.morphologies?.length ? { morphologies: await Promise.all(mtb.morphologies.map((code) => display(ctx, 'icdo3m', code, displays))) } : {}),
        ...(mtb.genes?.items.length ? {
            genes: {
                operator: mtb.genes.operator,
                items: await Promise.all(mtb.genes.items.map(async (item) => ({
                    ...item,
                    gene: await display(ctx, 'hgnc', item.gene, displays),
                    ...(item.partner ? { partner: await display(ctx, 'hgnc', item.partner, displays) } : {}),
                }))),
            },
        } : {}),
        ...(mtb.drugs?.items.length ? {
            drugs: {
                ...mtb.drugs,
                items: await Promise.all(mtb.drugs.items.map((code) => display(ctx, 'atc', code, displays))),
            },
        } : {}),
        ...(mtb.responses?.length ? { responses: mtb.responses.map((code) => ({ code, display: displays.get(code) ?? RECIST_LABELS[code] })) } : {}),
    };
}

function codingText(coding: IDisplayCoding): string {
    return `${coding.code} ${coding.display}`;
}

function chipsForMTB(criteria: any): ICriterionChip[] {
    const chips: ICriterionChip[] = [];

    if (criteria.diagnoses?.length) {
        chips.push({ label: 'Diagnose', values: criteria.diagnoses.map(codingText) });
    }

    if (criteria.morphologies?.length) {
        chips.push({ label: 'Morphologie', values: criteria.morphologies.map(codingText) });
    }

    if (criteria.genes?.items.length) {
        chips.push({
            label: 'Genveränderung',
            operator: criteria.genes.operator,
            values: criteria.genes.items.map((item: any) => [
                codingText(item.gene), 
                item.type, 
                item.proteinChange, 
                item.dnaChange, 
                item.copyNumber?.join('/'),
                item.partner ? `Partner ${codingText(item.partner)}` : undefined, 
                item.supporting ? 'unterstützend' : undefined,
            ].filter(Boolean).join(' ')),
        });
    }

    if (criteria.drugs?.items.length) {
        chips.push({
            label: 'Medikation',
            operator: criteria.drugs.operator,
            values: criteria.drugs.items.map((item: IDisplayCoding) => `${codingText(item)}${criteria.drugs.usage?.length ? ` (${criteria.drugs.usage.join('/')})` : ''}`),
        });
    }

    if (criteria.responses?.length) {
        chips.push({ label: 'Therapieansprechen', values: criteria.responses.map(codingText) });
    }

    return chips;
}

function chipsForRD(criteria: any): ICriterionChip[] {
    const chips: ICriterionChip[] = [];

    if (criteria.diagnoses?.length) {
        chips.push({ label: 'Diagnose', values: criteria.diagnoses.map(codingText) });
    }

    if (criteria.hpo?.length) {
        chips.push({ label: 'HPO-Merkmal', values: criteria.hpo.map(codingText) });
    }

    if (criteria.variants?.length) {
        chips.push({
            label: 'Variante',
            values: criteria.variants.map((variant: any) => [
                variant.gene ? codingText(variant.gene) : undefined, 
                variant.cDNAChange, 
                variant.gDNAChange, 
                variant.proteinChange,
            ].filter(Boolean).join(' ')),
        });
    }

    return chips;
}

function statementPrefix(useCase: 'mtb' | 'rd', criteria: any): string {
    const parts: string[] = [];

    if (useCase === 'mtb') {
        if (criteria.diagnoses?.length) {
            parts.push(`Diagnose ${criteria.diagnoses.map((item: IDisplayCoding) => item.code).join(' ODER ')} (inkl. Unterkodes)`);
        }

        if (criteria.morphologies?.length) {
            parts.push(`Morphologie ${criteria.morphologies.map((item: IDisplayCoding) => item.code).join(' ODER ')}`);
        }

        for (const item of criteria.genes?.items ?? []) {
            const details = [item.proteinChange, item.dnaChange, item.copyNumber?.join('/'), item.partner?.display].filter(Boolean).join(' ');

            parts.push(`${item.type ? `${item.type} in` : 'Genveränderung in'} ${item.gene.display}${details ? ` ${details}` : ''}`);
        }

        if (criteria.drugs?.items.length) {
            parts.push(`Medikation ${criteria.drugs.items.map((item: IDisplayCoding) => item.display).join(criteria.drugs.operator === 'and' ? ' UND ' : ' ODER ')}`);
        }

        if (criteria.responses?.length) {
            parts.push(`Therapieansprechen ${criteria.responses.map((item: IDisplayCoding) => item.code).join(' ODER ')}`);
        }
    } else {
        if (criteria.diagnoses?.length) {
            parts.push(`Diagnose ${criteria.diagnoses.map((item: IDisplayCoding) => item.code).join(' ODER ')}`);
        }

        if (criteria.hpo?.length) {
            parts.push(`HPO-Merkmal ${criteria.hpo.map((item: IDisplayCoding) => item.code).join(' ODER ')}`);
        }

        for (const variant of criteria.variants ?? []) {
            parts.push(`Variante ${[variant.gene?.display, variant.cDNAChange, variant.gDNAChange, variant.proteinChange].filter(Boolean).join(' ')}`);
        }
    }

    return parts.join(' UND ');
}

const numberFormat = new Intl.NumberFormat('de-DE');

export function populationStatement(useCase: 'mtb' | 'rd', criteria: any, count: number, total?: number): string {
    const prefix = statementPrefix(useCase, criteria);
    const unit = useCase === 'mtb' ? 'Patienten' : 'Fälle';
    const numbers = total === undefined ? numberFormat.format(count) : `${numberFormat.format(count)} von ${numberFormat.format(total)} ${unit}`;

    return `${prefix}: ${numbers}${total === undefined ? ` ${unit} (Standortgesamtzahl unbekannt)` : ''}`;
}

export function createQueryCard(record: IQueryRecord, criteria: any, expiresAfter: number): IQueryCard {
    let url = '';

    if (record.queryId) {
        url = record.useCase === 'mtb' ? `/mtb/query/${record.queryId}/summary` : `/rd/query/${record.queryId}`;
    }

    return {
        useCase: record.useCase,
        handle: record.handle,
        queryId: record.queryId,
        statement: populationStatement(record.useCase, criteria, record.count, record.total),
        criteria: record.useCase === 'mtb' ? chipsForMTB(criteria) : chipsForRD(criteria),
        count: record.count,
        total: record.total,
        url,
        expiresAt: new Date(Date.now() + expiresAfter * 1000).toISOString(),
    };
}

export function isCoding(value: unknown): value is ICoding {
    return Boolean(value && typeof value === 'object' && typeof (value as ICoding).code === 'string');
}

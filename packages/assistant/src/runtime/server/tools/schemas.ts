import { z } from 'zod';

const optionalString = z.string().min(1).nullish();
const operator = z.enum(['and', 'or']);

export const mtbCriteriaSchema = z.object({
    diagnoses: z.array(z.string().min(1)).nullish().describe('ICD-10-GM codes such as C34; descendants are included.'),
    morphologies: z.array(z.string().min(1)).nullish().describe('ICD-O-3 morphology codes including the behaviour digit, such as 8140/3.'),
    genes: z.object({
        operator,
        items: z.array(z.object({
            gene: z.string().min(1).describe('HGNC id, for example HGNC:6407.'),
            type: z.enum(['SNV', 'CNV', 'Fusion']).nullish(),
            proteinChange: optionalString,
            dnaChange: optionalString,
            copyNumber: z.array(z.enum(['low-level-gain', 'high-level-gain', 'loss'])).nullish(),
            partner: optionalString.describe('HGNC id of the fusion partner.'),
            supporting: z.boolean().nullish(),
        }).strict()).min(1),
    }).strict().nullish(),
    drugs: z.object({
        operator,
        items: z.array(z.string().min(1)).min(1).describe('ATC codes; group codes include their substances.'),
        usage: z.array(z.enum(['recommended', 'used'])).nullish(),
    }).strict().nullish(),
    responses: z.array(z.enum(['CR', 'PR', 'MR', 'SD', 'PD', 'NA'])).nullish(),
}).strict();

export const rdCriteriaSchema = z.object({
    diagnoses: z.array(z.object({
        system: z.enum(['orpha', 'icd10gm', 'alphaid']),
        code: z.string().min(1),
    }).strict()).nullish(),
    hpo: z.array(z.string().min(1)).nullish().describe('HPO codes such as HP:0001166; descendants are included.'),
    variants: z.array(z.object({
        gene: optionalString.describe('HGNC id.'),
        cDNAChange: optionalString,
        gDNAChange: optionalString,
        proteinChange: optionalString,
    }).strict()).nullish().describe('Variants combine with OR; fields inside one variant combine with AND.'),
}).strict();

export const describeDataSchema = z.object({}).strict();

export const lookupCodeSchema = z.object({
    system: z.enum(['icd10gm', 'icdo3m', 'hgnc', 'atc', 'hpo', 'orpha', 'alphaid']),
    terms: z.array(z.string().trim().min(1)).min(1).max(5),
    limit: z.number().int().min(1).max(10).nullish().describe('Maximum candidates per term; defaults to 8.'),
}).strict();

export const runQuerySchema = z.object({ criteria: z.union([mtbCriteriaSchema, rdCriteriaSchema]) }).strict();

const osSurvival = z.object({
    type: z.literal('os'),
    grouping: z.enum(['none', 'tumor-entity', 'treatment-obtained']),
}).strict();
const pfsSurvival = z.object({
    type: z.literal('pfs'),
    grouping: z.literal('therapy'),
}).strict();

export const getViewSchema = z.object({
    handle: z.string().regex(/^q[1-9]\d*$/),
    view: z.enum(['demographics', 'tumor-diagnostics', 'medication', 'gene-alterations', 'therapy-responses', 'survival-statistics', 'diagnostics']),
    part: z.string().min(1).nullish().describe([
        'Distribution within the view. Defaults: demographics=gender (gender, age, site);',
        'tumor-diagnostics=entities (entities, morphologies); medication=recommendations (recommendations, therapies);',
        'gene-alterations=alterations; therapy-responses=responses; survival-statistics=median; RD diagnostics=diagnoses (diagnoses, hpo).',
    ].join(' ')),
    survival: z.union([osSurvival, pfsSurvival]).nullish().describe('Only for survival-statistics. Valid pairs: os+none/tumor-entity/treatment-obtained, pfs+therapy.'),
}).strict();

export const cannotAnswerSchema = z.object({
    reason: z.string().min(1),
    suggestion: z.string().min(1).nullish(),
}).strict();

export function removeNulls<T>(value: T): T {
    if (Array.isArray(value)) {
        return value.map((item) => removeNulls(item)) as T;
    }

    if (value && typeof value === 'object') {
        return Object.fromEntries(
            Object.entries(value as Record<string, unknown>)
                .filter(([, nested]) => nested !== null)
                .map(([key, nested]) => [key, removeNulls(nested)]),
        ) as T;
    }

    return value;
}

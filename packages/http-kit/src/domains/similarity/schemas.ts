import { z } from 'zod';

export const useCaseSchema = z.enum(['MTB', 'RD']);
export const modalitySchema = z.enum(['entity', 'molecular', 'biomarker', 'therapy', 'clinical', 'diagnosis', 'phenotype', 'genotype']);
export const weightStepSchema = z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)]);
export const matchLabelSchema = z.enum(['HIGH', 'MEDIUM', 'LOW', 'NONE']);
export const sortModeSchema = z.enum(['LABEL', 'SCORE']);
export const featureStateSchema = z.enum(['ON', 'MUST', 'IGNORE']);
export const presetNameSchema = z.enum([
    'MUTATION_EXACT', 
    'GENE_PATHWAY', 
    'TUMOUR_AGNOSTIC', 
    'THERAPY_COURSE', 
    'BALANCED', 
    'DIAGNOSE_ME', 
    'MATCHMAKING', 
    'SAME_DIAGNOSIS',
]);
export const entityGranularitySchema = z.enum(['CODE', 'CATEGORY', 'BLOCK']);
export const therapyGranularitySchema = z.enum(['EXACT', 'ATC4']);
export const phenotypeModeSchema = z.enum(['SYMMETRIC', 'ONE_SIDED']);
export const molecularKindSchema = z.enum(['SNV', 'RESISTANCE', 'CNV_AMP', 'CNV_LOSS', 'FUSION']);
export const ageBandSchema = z.enum(['0-1', '1-5', '6-12', '13-17', '18-39', '40+']);
export const verificationStatusSchema = z.enum(['confirmed', 'provisional', 'partial', 'unconfirmed']);
export const recistSchema = z.enum(['CR', 'PR', 'MR', 'SD', 'PD']);
export const warningSchema = z.enum(['UNKNOWN_TERMS', 'PROFILE_LOW_SPECIFICITY', 'NO_SCORED_VARIANTS']);
const unit = z.number().min(0).max(1);
const count = z.number().int().nonnegative();
const rung = z.number().int().min(1).max(4);
/** Partial modality maps allow one shared model for the two use cases. */
export const weightsSchema = z.partialRecord(modalitySchema, weightStepSchema);
export const codeDisplaySchema = z.object({
    code: z.string(), 
    display: z.string(), 
    system: z.string().optional(), 
});
export const resourcesSchema = z.object({
    roleTable: z.string(), 
    icd10Blocks: z.string(), 
    hpo: z.string(), 
    hgnc: z.string(),
});
export const profileSettingsSchema = z.object({
    weights: weightsSchema.optional(),
    entityGranularity: entityGranularitySchema.optional(),
    molecularMaxRung: rung.optional(),
    therapyGranularity: therapyGranularitySchema.optional(),
    tumourAgnostic: z.boolean().optional(),
    biomarkerSwitches: z.object({
        tmb: z.boolean(), 
        msi: z.boolean(), 
        hrd: z.boolean(), 
    }).optional(),
    clinicalSwitches: z.object({
        age: z.boolean(), 
        sex: z.boolean(), 
        ecog: z.boolean().optional(), 
    }).optional(),
    featureStates: z.record(z.string(), featureStateSchema).optional(),
    phenotypeMode: phenotypeModeSchema.optional(),
    genotypeMaxRung: z.union([z.literal(1), z.literal(2)]).optional(),
    pools: z.object({ solved: z.boolean(), unsolved: z.boolean() }).optional(),
    matchmaking: z.boolean().optional(),
    excludedTerms: z.array(z.string()).optional(),
    allModalitiesMustMatch: z.boolean().optional(),
    minLabel: z.enum(['LOW', 'NONE']).optional(),
    limit: z.number().int().min(1).max(200).optional(),
});
export const searchRequestSchema = profileSettingsSchema.extend({
    contract: z.literal('v0'),
    useCase: useCaseSchema,
    indexPatientId: z.string(),
    indexEvent: z.literal('CURRENT'),
    preset: presetNameSchema,
});
export const presetSchema = profileSettingsSchema.extend({
    name: presetNameSchema,
    display: z.string(),
    weights: weightsSchema,
    sortMode: sortModeSchema,
});
export const similarityConfigSchema = z.object({
    contract: z.literal('v0'),
    useCase: useCaseSchema,
    resources: resourcesSchema,
    steps: z.tuple([z.literal(0), z.literal(1), z.literal(3), z.literal(5)]),
    modalities: z.array(modalitySchema),
    presets: z.array(presetSchema),
});
export const queryFeatureSchema = z.object({
    id: z.string(),
    modality: modalitySchema,
    display: z.string(),
    state: featureStateSchema,
    kind: molecularKindSchema.optional(),
    allele: z.string().optional(),
    alleleGroup: z.string().nullable().optional(),
});
export const molecularFeatureSchema = z.object({
    gene: codeDisplaySchema, 
    kind: molecularKindSchema, 
    allele: z.string(), 
    alleleGroup: z.string().nullable(), 
    display: z.string(),
});
export const molecularMatchSchema = z.object({
    queryFeature: molecularFeatureSchema, 
    candidateFeature: molecularFeatureSchema, 
    rung, 
    lambda: unit,
});
export const mtbEntityDetailSchema = z.object({
    type: z.literal('mtb-entity'),
    queryCode: codeDisplaySchema.nullable(),
    candidateCode: codeDisplaySchema.nullable(),
    rung: z.number().int().min(1).max(3).nullable(),
    accepted: z.boolean(),
    concordant: z.boolean(),
});
export const mtbMolecularDetailSchema = z.object({
    type: z.literal('mtb-molecular'),
    O: z.number().nonnegative(),
    selfQ: count,
    selfP: count,
    matches: z.array(molecularMatchSchema),
    unmatchedQuery: z.array(molecularFeatureSchema),
    candidateOnly: z.array(molecularFeatureSchema),
    unscored: z.array(z.object({
        gene: codeDisplaySchema, 
        kind: z.string(), 
        allele: z.string(), 
        display: z.string(), 
    })),
    bestRung: rung.nullable(),
});
export const biomarkerPartSchema = z.object({
    queryClass: z.enum(['low', 'intermediate', 'high', 'stable', 'unstable', 'msi-low']).nullable(),
    candidateClass: z.enum(['low', 'intermediate', 'high', 'stable', 'unstable', 'msi-low']).nullable(),
    used: z.boolean(),
    equal: z.boolean(),
});
export const mtbBiomarkerDetailSchema = z.object({
    type: z.literal('mtb-biomarker'),
    tmb: biomarkerPartSchema,
    msi: biomarkerPartSchema,
    hrd: biomarkerPartSchema,
    definingShared: z.array(z.enum(['tmb', 'msi', 'hrd'])),
});
export const therapyCodeSchema = codeDisplaySchema.extend({ originalCodes: z.array(codeDisplaySchema) });
export const mtbTherapyDetailSchema = z.object({
    type: z.literal('mtb-therapy'),
    granularity: therapyGranularitySchema,
    shared: z.array(therapyCodeSchema),
    queryOnly: z.array(therapyCodeSchema),
    candidateOnly: z.array(therapyCodeSchema),
});
export const clinicalPartSchema = z.object({
    queryValue: z.union([z.number(), codeDisplaySchema, ageBandSchema]).nullable(),
    candidateValue: z.union([z.number(), codeDisplaySchema, ageBandSchema]).nullable(),
    s: unit.nullable(),
    used: z.boolean(),
});
export const mtbClinicalDetailSchema = z.object({
    type: z.literal('mtb-clinical'), 
    age: clinicalPartSchema, 
    sex: clinicalPartSchema, 
    ecog: clinicalPartSchema,
});
export const rdClinicalDetailSchema = z.object({
    type: z.literal('rd-clinical'), 
    age: clinicalPartSchema, 
    sex: clinicalPartSchema, 
});
export const phenotypeTermMatchSchema = z.object({
    queryTerm: codeDisplaySchema, 
    candidateTerm: codeDisplaySchema.nullable(), 
    commonAncestor: codeDisplaySchema.nullable(), 
    IC: z.number().nonnegative(),
});
export const rdPhenotypeDetailSchema = z.object({
    type: z.literal('rd-phenotype'),
    mode: phenotypeModeSchema,
    s: unit.nullable(),
    dirQP: unit.nullable(),
    dirPQ: unit.nullable().optional(),
    negLog10p: z.number().nonnegative().nullable(),
    level: matchLabelSchema,
    nullBucket: z.string().nullable(),
    perQueryTerm: z.array(phenotypeTermMatchSchema),
    exclusionConflicts: z.array(z.object({ queryTerm: codeDisplaySchema, candidateTerm: codeDisplaySchema })),
});
export const genotypeVariantSchema = z.object({
    alleleKey: z.string(),
    proteinChange: z.string().nullable(),
    zygosity: z.enum(['heterozygous', 'homozygous', 'hemizygous', 'comp-het']).nullable(),
    acmgClass: z.enum(['1', '2', '3', '4', '5']).nullable(),
    modeOfInheritance: z.array(codeDisplaySchema),
});
export const rdGenotypeDetailSchema = z.object({
    type: z.literal('rd-genotype'),
    gene: codeDisplaySchema.nullable(),
    rung: z.union([z.literal(1), z.literal(2)]).nullable(),
    compatible: z.boolean(),
    biallelicRequired: z.boolean(),
    queryVariants: z.array(genotypeVariantSchema),
    candidateVariants: z.array(genotypeVariantSchema),
});
export const rdDiagnosisDetailSchema = z.object({
    type: z.literal('rd-diagnosis'),
    queryCodes: z.array(codeDisplaySchema),
    candidateCodes: z.array(codeDisplaySchema),
    sharedCodes: z.array(codeDisplaySchema),
    verificationStatus: verificationStatusSchema,
});
export const modalityDetailSchema = z.discriminatedUnion('type', [
    mtbEntityDetailSchema, 
    mtbMolecularDetailSchema, 
    mtbBiomarkerDetailSchema, 
    mtbTherapyDetailSchema, 
    mtbClinicalDetailSchema,
    rdPhenotypeDetailSchema, 
    rdGenotypeDetailSchema, 
    rdDiagnosisDetailSchema, 
    rdClinicalDetailSchema,
]);
export const modalityResultSchema = z.object({
    step: weightStepSchema,
    w: z.union([z.literal(0), z.literal(1), z.literal(3), z.literal(5)]),
    s: unit.nullable(),
    assessable: z.boolean(),
    g: unit.nullable(),
    contribution: unit,
    detail: modalityDetailSchema,
});
const summaryBase = {
    sex: codeDisplaySchema.nullable(), 
    vitalStatus: codeDisplaySchema.nullable(), 
    managingSite: z.string().nullable(),
};
export const mtbSummarySchema = z.object({
    ...summaryBase,
    ageYears: z.number().nonnegative().nullable(),
    diagnosis: codeDisplaySchema.nullable(),
    lastRecommendation: z.object({
        issuedOn: z.string(), 
        medications: z.array(z.string()), 
        levelOfEvidence: codeDisplaySchema.nullable(),
    }).nullable(),
    bestResponse: z.object({ code: recistSchema, date: z.string() }).nullable(),
});
export const rdSummarySchema = z.object({
    ...summaryBase,
    ageBand: ageBandSchema.nullable(),
    diagnosis: z.array(codeDisplaySchema.extend({ verificationStatus: codeDisplaySchema.extend({ code: verificationStatusSchema }) })),
    genes: z.array(z.string()),
});
export const patientSummarySchema = z.union([mtbSummarySchema, rdSummarySchema]);
export const resultRowSchema = z.object({
    patientId: z.string(),
    rank: z.number().int().positive(),
    label: matchLabelSchema,
    S: unit,
    C: unit,
    summary: patientSummarySchema,
    modalities: z.partialRecord(modalitySchema, modalityResultSchema),
});
export const labelCountsSchema = z.object({
    HIGH: count, 
    MEDIUM: count, 
    LOW: count, 
    NONE: count, 
});
export const poolSchema = z.object({
    entries: z.array(resultRowSchema),
    tau: z.partialRecord(modalitySchema, unit),
    tieOverflow: z.partialRecord(modalitySchema, count),
    outsideCounts: labelCountsSchema,
});
export const mtbOverviewSchema = z.object({
    hits: count,
    withRecommendation: count,
    therapyStarted: count,
    evaluable: count,
    responders: count,
    bestResponse: z.partialRecord(recistSchema, count),
});
export const countedCodeSchema = codeDisplaySchema.extend({ count });
export const rdOverviewSchema = z.object({
    hits: count,
    byVerificationStatus: z.partialRecord(verificationStatusSchema, count),
    topDiagnoses: z.array(countedCodeSchema).max(5),
    topGenes: z.array(countedCodeSchema).max(5),
});
export const overviewSchema = z.union([mtbOverviewSchema, rdOverviewSchema]);
export const responseHeaderSchema = z.object({
    contract: z.literal('v0'),
    resources: resourcesSchema,
    request: searchRequestSchema,
    matching: z.enum(['greedy', 'exact']).optional(),
    queryFeatures: z.array(queryFeatureSchema),
    queryAssessable: z.partialRecord(modalitySchema, z.boolean()),
    warnings: z.array(warningSchema),
    overview: overviewSchema,
});
export const indexPatientViewSchema = responseHeaderSchema.extend({
    patient: z.object({ patientId: z.string(), summary: patientSummarySchema }),
    defaultPreset: presetNameSchema,
});
export const searchResultSchema = responseHeaderSchema.extend({
    counts: labelCountsSchema.extend({ checked: count }), 
    pool: poolSchema, 
    results: z.array(resultRowSchema),
});

export function parseSearchResult(json: unknown): z.infer<typeof searchResultSchema> {
    return searchResultSchema.parse(json);
}

export const biomarkerSwitchesSchema = profileSettingsSchema.shape.biomarkerSwitches.unwrap();
export const clinicalSwitchesSchema = profileSettingsSchema.shape.clinicalSwitches.unwrap();
export const candidatePoolsSchema = profileSettingsSchema.shape.pools.unwrap();
export const featureStatesSchema = profileSettingsSchema.shape.featureStates.unwrap();
export const unscoredFeatureSchema = mtbMolecularDetailSchema.shape.unscored.element;
export const exclusionConflictSchema = rdPhenotypeDetailSchema.shape.exclusionConflicts.element;
export const lastRecommendationSchema = mtbSummarySchema.shape.lastRecommendation.unwrap();
export const bestResponseSchema = mtbSummarySchema.shape.bestResponse.unwrap();
export const rdDiagnosisSummarySchema = rdSummarySchema.shape.diagnosis.element;
export const indexPatientSchema = indexPatientViewSchema.shape.patient;
export const responseCountsSchema = searchResultSchema.shape.counts;
export const modalityResultsSchema = resultRowSchema.shape.modalities;

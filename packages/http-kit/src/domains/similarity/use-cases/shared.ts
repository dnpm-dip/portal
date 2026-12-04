import { z } from 'zod';
import { ageBandSchema, codedSchema, diagnosisSystemSchema } from '../schemas';

export const diagnosisCodeSchema = z.object({
    system: diagnosisSystemSchema,
    code: z.string(),
    display: z.string(),
});
export const lastRecommendationSchema = z.object({
    issuedOn: z.string(),
    medications: z.array(codedSchema),
    levelOfEvidence: z.string().nullable(),
});
export const bestResponseSchema = z.object({ response: codedSchema, date: z.string() });
export const responseCountsSchema = z.object({
    CR: z.number().int(),
    PR: z.number().int(),
    MR: z.number().int(),
    SD: z.number().int(),
    PD: z.number().int(),
});
export const statusCountsSchema = z.object({
    confirmed: z.number().int(),
    partial: z.number().int(),
    provisional: z.number().int(),
    unconfirmed: z.number().int(),
});
export const codeCountSchema = z.object({ code: codedSchema, count: z.number().int() });
export const geneCountSchema = z.object({ gene: z.string(), count: z.number().int() });
export const similaritySummarySchema = z.object({
    ageYears: z.number().int().nullable(),
    ageBand: ageBandSchema.nullable(),
    sex: codedSchema,
    vitalStatus: codedSchema,
    managingSite: z.string().nullable(),
    mainDiagnosis: codedSchema.nullable(),
    diagnoses: z.array(diagnosisCodeSchema).nullable(),
    verificationStatus: codedSchema.nullable(),
    lastRecommendation: lastRecommendationSchema.nullable(),
    bestResponse: bestResponseSchema.nullable(),
    genes: z.array(z.string()).nullable(),
});
export const similarityOverviewSchema = z.object({
    hits: z.number().int(),
    withRecommendation: z.number().int().nullable(),
    therapyStarted: z.number().int().nullable(),
    evaluable: z.number().int().nullable(),
    responders: z.number().int().nullable(),
    bestResponse: responseCountsSchema.nullable(),
    byVerificationStatus: statusCountsSchema.nullable(),
    topDiagnoses: z.array(codeCountSchema).nullable(),
    topGenes: z.array(geneCountSchema).nullable(),
});

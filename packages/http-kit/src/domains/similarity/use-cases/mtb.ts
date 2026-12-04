import { z } from 'zod';
import { similarityOverviewSchema, similaritySummarySchema } from './shared';

export const mtbSimilaritySummarySchema = similaritySummarySchema.extend({
    ageBand: z.null(),
    diagnoses: z.null(),
    verificationStatus: z.null(),
    genes: z.null(),
});
export const mtbSimilarityOverviewSchema = similarityOverviewSchema.extend({
    byVerificationStatus: z.null(),
    topDiagnoses: z.null(),
    topGenes: z.null(),
});

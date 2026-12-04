import { z } from 'zod';
import { similarityOverviewSchema, similaritySummarySchema } from './shared';

export const rdSimilaritySummarySchema = similaritySummarySchema.extend({
    ageYears: z.null(),
    mainDiagnosis: z.null(),
    lastRecommendation: z.null(),
    bestResponse: z.null(),
});
export const rdSimilarityOverviewSchema = similarityOverviewSchema.extend({
    withRecommendation: z.null(),
    therapyStarted: z.null(),
    evaluable: z.null(),
    responders: z.null(),
    bestResponse: z.null(),
});

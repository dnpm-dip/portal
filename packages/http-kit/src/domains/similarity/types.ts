import type { z } from 'zod';
import type * as schemas from './schemas';

import type * as adapterSchemas from './use-cases/shared';

import type { mtbSimilarityOverviewSchema, mtbSimilaritySummarySchema } from './use-cases/mtb';

import type { rdSimilarityOverviewSchema, rdSimilaritySummarySchema } from './use-cases/rd';

export type Coded = z.infer<typeof schemas.codedSchema>;
export type Limits = z.infer<typeof schemas.limitsSchema>;
export type ParameterOption = z.infer<typeof schemas.parameterOptionSchema>;
export type EnabledWhen = z.infer<typeof schemas.enabledWhenSchema>;
export type ParameterSpec = z.infer<typeof schemas.parameterSpecSchema>;
export type Constraint = z.infer<typeof schemas.constraintSchema>;
export type Modality = z.infer<typeof schemas.modalitySchema>;
export type ModalityScale = z.infer<typeof schemas.modalityScaleSchema>;
export type Preset = z.infer<typeof schemas.presetSchema>;
export type Label = z.infer<typeof schemas.labelSchema>;
export type Aggregation = z.infer<typeof schemas.aggregationSchema>;
export type FeatureStateSpec = z.infer<typeof schemas.featureStateSpecSchema>;
export type MetricDescriptor = z.infer<typeof schemas.metricDescriptorSchema>;
export type EffectiveProfile = z.infer<typeof schemas.effectiveProfileSchema>;
export type QueryFeature = z.infer<typeof schemas.queryFeatureSchema>;
export type Warning = z.infer<typeof schemas.warningSchema>;
export type FeatureRef = z.infer<typeof schemas.featureRefSchema>;
export type Relation = z.infer<typeof schemas.relationSchema>;
export type Match = z.infer<typeof schemas.matchSchema>;
export type Fact = z.infer<typeof schemas.factSchema>;
export type Note = z.infer<typeof schemas.noteSchema>;
export type Explanation = z.infer<typeof schemas.explanationSchema>;
export type ModalityScore = z.infer<typeof schemas.modalityScoreSchema>;
export type Counts = z.infer<typeof schemas.countsSchema>;
export type PoolList = z.infer<typeof schemas.poolListSchema>;
export type WeightedSumPool = z.infer<typeof schemas.weightedSumPoolSchema>;
export type SearchRequest = z.infer<typeof schemas.searchRequestSchema>;
export type SimilarityConfig = z.infer<typeof schemas.similarityConfigSchema>;
export type UseCase = z.infer<typeof schemas.useCaseSchema>;
export type SortMode = z.infer<typeof schemas.sortModeSchema>;
export type FeatureState = z.infer<typeof schemas.featureStateSchema>;
export type Resources = z.infer<typeof schemas.resourcesSchema>;
export type Row<TSummary = Record<string, unknown>> = Omit<z.infer<typeof schemas.rowSchema>, 'summary'> & { summary: TSummary };
export type Pool<TSummary = Record<string, unknown>> = Omit<z.infer<typeof schemas.poolSchema>, 'entries'> & { entries: CompactRow<TSummary>[] };
export type IndexPatientView<TSummary = Record<string, unknown>> = Omit<z.infer<typeof schemas.indexPatientViewSchema>, 'patient'> & { patient: TSummary };
export type SearchResult<TSummary = Record<string, unknown>, TOverview = Record<string, unknown>> = Omit<z.infer<typeof schemas.searchResultSchema>, 'results' | 'pool' | 'overview'> & {
    results: CompactRow<TSummary>[],
    pool: Pool<TSummary> | null,
    overview: TOverview | null
};
export interface ISimilarityAPI {
    getConfig(): Promise<SimilarityConfig>;
    getIndexPatient(patientId: string, metric?: string): Promise<IndexPatientView>;
    search(request: SearchRequest): Promise<SearchResult>;
    explain(request: ExplanationRequest): Promise<ExplanationResult>;
}
export type DiagnosisCode = z.infer<typeof adapterSchemas.diagnosisCodeSchema>;
export type LastRecommendation = z.infer<typeof adapterSchemas.lastRecommendationSchema>;
export type BestResponse = z.infer<typeof adapterSchemas.bestResponseSchema>;
export type ResponseCounts = z.infer<typeof adapterSchemas.responseCountsSchema>;
export type StatusCounts = z.infer<typeof adapterSchemas.statusCountsSchema>;
export type CodeCount = z.infer<typeof adapterSchemas.codeCountSchema>;
export type GeneCount = z.infer<typeof adapterSchemas.geneCountSchema>;
export type MtbSimilaritySummary = z.infer<typeof mtbSimilaritySummarySchema>;
export type MtbSimilarityOverview = z.infer<typeof mtbSimilarityOverviewSchema>;
export type RdSimilaritySummary = z.infer<typeof rdSimilaritySummarySchema>;
export type RdSimilarityOverview = z.infer<typeof rdSimilarityOverviewSchema>;
export type ParameterKind = z.infer<typeof schemas.parameterKindSchema>;
export type AggregationKind = z.infer<typeof schemas.aggregationKindSchema>;
export type Visibility = z.infer<typeof schemas.visibilitySchema>;
export type ConstraintKind = z.infer<typeof schemas.constraintKindSchema>;
export type ScaleKind = z.infer<typeof schemas.scaleKindSchema>;
export type LabelTone = z.infer<typeof schemas.labelToneSchema>;
export type RelationTone = z.infer<typeof schemas.relationToneSchema>;
export type NoteTone = z.infer<typeof schemas.noteToneSchema>;
export type DiagnosisSystem = z.infer<typeof schemas.diagnosisSystemSchema>;
export type AgeBand = z.infer<typeof schemas.ageBandSchema>;
export type Summary = z.infer<typeof adapterSchemas.similaritySummarySchema>;
export type Overview = z.infer<typeof adapterSchemas.similarityOverviewSchema>;

export type RowMatch = z.infer<typeof schemas.rowMatchSchema>;
export type RowFact = z.infer<typeof schemas.rowFactSchema>;
export type RowNote = z.infer<typeof schemas.rowNoteSchema>;
export type RowItems = z.infer<typeof schemas.rowItemsSchema>;
export type CompactModalityScore = z.infer<typeof schemas.compactModalityScoreSchema>;
export type ExplanationRequest = z.infer<typeof schemas.explanationRequestSchema>;
export type CompactRow<TSummary = Record<string, unknown>> = Omit<z.infer<typeof schemas.compactRowSchema>, 'summary'> & { summary: TSummary };
export type ExplanationResult<TSummary = Record<string, unknown>> = Omit<z.infer<typeof schemas.explanationResultSchema>, 'row'> & { row: Row<TSummary> };

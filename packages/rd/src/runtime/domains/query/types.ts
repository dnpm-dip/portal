import type {
    CodeRecord,
    Coding,
    CohortGroup,
    Distribution,
    DistributionConceptsCount,
    KeyValueRecords,
    QueryBase,
    QueryRequestMode,
    QuerySummaryBase,
    QuerySummaryDemographics,
    ResourceCollectionLoadMeta,
    ResourceCollectionResponse,
} from '@dnpm-dip/http-kit';
import type { URLQueryRecord } from '@dnpm-dip/kit';
import type { PatientMatch, PatientRecord } from '../patient';

export type VariantCriteria = 'gene' |
'cDNAChange' |
'gDNAChange' |
'proteinChange' |
'acmgClass' |
'acmgCriteria' |
'zygosity' |
'segregationAnalysis' |
'modeOfInheritance' |
'significance';

export type QueryCriteriaVariant<
    V = CodeRecord,
> = {
    [K in VariantCriteria]?: V
};

export type QueryCriteria = {
    diagnoses?: CodeRecord[],
    hpoTerms?: CodeRecord[],
    variants?: QueryCriteriaVariant[]
};

export type QuerySessionCreate = {
    mode?: CodeRecord<`${QueryRequestMode}` | QueryRequestMode>,
    sites?: Coding[],
    criteria: QueryCriteria
};

export type QueryDiagnosisFilter = {
    codes?: Coding[],
};

export type QueryHpoFilter = {
    value?: Coding[]
};

export type QueryCohortFilter = {
    code?: Coding[],
    /** The groups of the listed cohorts; absent with a gateway without cohort groups. */
    groups?: CohortGroup[]
};

export type QuerySession = QueryBase<QueryCriteria>;

export type QuerySummaryDiagnostics = {
    overallDistributions: {
        hpoTerms: Distribution<Coding>,
        diagnoses: Distribution<Coding>
    },
    distributionsByVariant: KeyValueRecords<Coding, {
        diagnoses: Distribution<Coding>,
        hpoTerms: Distribution<Coding>
    }>
};

/**
 * Each cohort is counted at most once per patient and every distribution's total is the patient count,
 * so the percentages of `cohortDistribution` can add up to more than 100.
 * The group fields are absent with a gateway without cohort groups.
 */
export type QuerySummaryCohorts = {
    patientCount: number,
    sourceCohortDistribution: DistributionConceptsCount<Coding>,
    cohortDistribution: DistributionConceptsCount<Coding>,
    /** Patients by the group of their source cohort. */
    sourceGroupDistribution?: DistributionConceptsCount<Coding>,
    /** Patients per group, counted once per group even when in several of its cohorts. */
    groupDistribution?: DistributionConceptsCount<Coding>,
    /** The groups of the cohorts in the query's records. */
    groups?: CohortGroup[]
};

export type QuerySummary = QuerySummaryBase & {
    diagnostics: QuerySummaryDiagnostics
};

export interface IQueryAPI {
    submit(query: QuerySessionCreate) : Promise<QuerySession>;
    getOne(id: string) : Promise<QuerySession>;
    update(id: string, query?: Partial<QuerySessionCreate>) : Promise<QuerySession>;
    getDiagnosisFilter(id: string) : Promise<QueryDiagnosisFilter>;
    getHpoFilter(id: string) : Promise<QueryHpoFilter>;
    getCohortFilter(id: string) : Promise<QueryCohortFilter>;
    getPatients(id: string, meta?: ResourceCollectionLoadMeta) : Promise<ResourceCollectionResponse<PatientMatch>>;
    getDemographics(queryId: string, query?: URLQueryRecord) : Promise<QuerySummaryDemographics>;
    getDiagnostics(queryId: string, query?: URLQueryRecord) : Promise<QuerySummaryDiagnostics>;
    getCohorts(queryId: string, query?: URLQueryRecord) : Promise<QuerySummaryCohorts>;
    getPatientRecord(queryId: string, patientId: string) : Promise<PatientRecord>;
}

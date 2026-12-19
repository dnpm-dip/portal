import type { ResultCard, UseCase } from '../../shared/types';
import type { IToolContext } from '../types';

export interface ICoding {
    code: string;
    display?: string;
    system?: string;
    version?: string;
}

export interface IMTBGeneCriterion {
    gene: string;
    type?: 'SNV' | 'CNV' | 'Fusion';
    proteinChange?: string;
    dnaChange?: string;
    copyNumber?: ('low-level-gain' | 'high-level-gain' | 'loss')[];
    partner?: string;
    supporting?: boolean;
}

export interface IMTBCriteria {
    diagnoses?: string[];
    morphologies?: string[];
    genes?: { operator: 'and' | 'or'; items: IMTBGeneCriterion[] };
    drugs?: {
        operator: 'and' | 'or'; 
        items: string[]; 
        usage?: ('recommended' | 'used')[] 
    };
    responses?: ('CR' | 'PR' | 'MR' | 'SD' | 'PD' | 'NA')[];
}

export interface IRDDiagnosisCriterion {
    system: 'orpha' | 'icd10gm' | 'alphaid';
    code: string;
}

export interface IRDVariantCriterion {
    gene?: string;
    cDNAChange?: string;
    gDNAChange?: string;
    proteinChange?: string;
}

export interface IRDCriteria {
    diagnoses?: IRDDiagnosisCriterion[];
    hpo?: string[];
    variants?: IRDVariantCriterion[];
}

export type SimplifiedCriteria = IMTBCriteria | IRDCriteria;

export interface IDipQuery {
    id: string;
    criteria?: Record<string, unknown>;
    expiresAfter: number;
}

export interface IPatientMatchCollection {
    size: number;
    entries?: unknown[];
}

export interface IDistributionValue {
    count: number;
    percent: number;
}

export interface IDistributionElement {
    key: unknown;
    value: IDistributionValue;
    children?: IDistributionElement[];
}

export interface IDistribution {
    total: number;
    elements: IDistributionElement[];
}

export interface IDisplayCoding {
    code: string;
    display: string;
}

/** A group of cohorts (e.g. all sub-studies of one database); a cohort without group is a group of its own with its code. */
export interface ICohortGroup extends IDisplayCoding {
    cohorts: IDisplayCoding[];
}

/** A cohort of a query's cohort filter on the card; a group code given to run_query stays one entry with the number of its cohorts. */
export interface ICohortLabel extends IDisplayCoding {
    size?: number;
}

/** The cohorts of a site; `groups` only when DIP sends cohort groups. */
export interface ISiteCohorts {
    cohorts: IDisplayCoding[];
    groups?: ICohortGroup[];
}

/** `GET /{mtb,rd}/queries/{id}/cohorts`: each cohort counted at most once per patient; both totals are `patientCount`. */
export interface ICohortCounts {
    patientCount: number;
    sourceCohortDistribution: IDistribution;
    cohortDistribution: IDistribution;
}

export interface IRunQueryResult {
    handle: string;
    count: number;
    total?: number;
    /** Share of the total; absent when the total is unknown. */
    percent?: number;
    criteria: unknown;
    /** The cohort result filter with display names. */
    cohorts?: IDisplayCoding[];
    statement: string;
    /** What count and total refer to when a cohort filter is set. */
    note?: string;
}

export interface IDistributionViewResult {
    kind: 'distribution';
    handle: string;
    view: string;
    part: string;
    unit: string;
    total: number;
    denominator: string;
    rows: {
        key: string;
        label: string;
        count: number;
        percent: number;
    }[];
    /** Sum of the rows after the top 20, when each member is in one row only. */
    other?: { count: number; percent: number };
    /** Number of rows after the top 20 when a member can be in several rows (cohort memberships): their counts cannot be summed. */
    omittedRows?: number;
    note?: string;
}

export interface ITableViewResult {
    kind: 'table';
    handle: string;
    view: string;
    part: string;
    unit: string;
    total?: number;
    /** gene-alterations: number of distinct entity/alteration rows DIP has (not variants or patients). */
    distinctCombinations?: number;
    columns: string[];
    rows: (string | number)[][];
    note?: string;
}

export type ViewResult = IDistributionViewResult | ITableViewResult;

export interface IViewReduction {
    result: ViewResult;
    card: ResultCard;
}

export type QueryToolContext = Pick<IToolContext, 'dip' | 'state' | 'emit' | 'signal'> & { useCase: UseCase };

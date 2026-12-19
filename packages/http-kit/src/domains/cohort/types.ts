import type { Coding } from '../coding';

/**
 * A group of cohorts (coding system `dnpm-dip/cohort-group`), e.g. all sub-studies of one database,
 * with the cohorts it holds. A cohort without a group is a group of its own (group code = cohort code).
 */
export type CohortGroup = {
    group: Coding,
    cohorts: Coding[]
};

export type CohortGroupRowCohort = {
    coding: Coding,
    count: number,
    percent: number
};

export type CohortGroupRow = {
    /** The group coding; the cohort coding for a cohort without group information. */
    coding: Coding,
    count: number,
    percent: number,
    /** The cohorts of the group present in the cohort distribution, with their own counts. */
    children: CohortGroupRowCohort[],
    /** Every cohort of the group: filtering by the group means filtering by all of them. */
    members: Coding[]
};

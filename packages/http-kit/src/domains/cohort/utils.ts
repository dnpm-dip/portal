import type { Coding } from '../coding';
import type { DistributionConceptsCount } from '../types';
import type {
    CohortGroup,
    CohortGroupRow,
    CohortGroupRowCohort,
} from './types';

function codeOf(coding: Coding) : string {
    return `${coding.code}`;
}

function labelOf(coding: Coding) : string {
    return coding.display || codeOf(coding);
}

function byCountAndLabel(a: CohortGroupRowCohort, b: CohortGroupRowCohort) : number {
    return b.count - a.count || labelOf(a.coding).localeCompare(labelOf(b.coding), 'de');
}

function byCode(a: Coding, b: Coding) : number {
    return codeOf(a).localeCompare(codeOf(b));
}

/**
 * Adds the coding unless a coding with the same code is listed.
 */
function addCoding(list: Coding[], coding: Coding) : void {
    const listed = list.some((item) => codeOf(item) === codeOf(coding));

    if (!listed) {
        list.push(coding);
    }
}

/**
 * The group code of each cohort the mapping lists (the first group wins) and the cohorts of each group.
 */
function indexGroups(groups: CohortGroup[]) {
    const groupOf = new Map<string, Coding>();
    const membersOf = new Map<string, Coding[]>();

    for (const item of groups) {
        const members = membersOf.get(codeOf(item.group)) ?? [];

        for (const cohort of item.cohorts) {
            if (!groupOf.has(codeOf(cohort))) {
                groupOf.set(codeOf(cohort), item.group);
            }

            addCoding(members, cohort);
        }

        membersOf.set(codeOf(item.group), members);
    }

    return { groupOf, membersOf };
}

function ownRow(cohort: CohortGroupRowCohort) : CohortGroupRow {
    return {
        ...cohort,
        children: [cohort],
        members: [cohort.coding],
    };
}

/**
 * Groups the given cohorts by the group mapping of the gateway, keeping only the given cohorts.
 * A cohort the mapping does not list is a group of its own, so without a mapping (older gateway)
 * every cohort is its own group. Groups and the cohorts of a group are sorted by code.
 */
export function buildCohortGroups(cohorts: Coding[], groups: CohortGroup[] = []) : CohortGroup[] {
    const { groupOf } = indexGroups(groups);
    const output : CohortGroup[] = [];
    const outputOf = new Map<string, CohortGroup>();

    for (const cohort of cohorts) {
        const group = groupOf.get(codeOf(cohort)) ?? cohort;
        const entry = outputOf.get(codeOf(group));

        if (entry) {
            addCoding(entry.cohorts, cohort);
        } else {
            const created = { group, cohorts: [cohort] };

            output.push(created);
            outputOf.set(codeOf(group), created);
        }
    }

    return output
        .map((item) => ({ group: item.group, cohorts: item.cohorts.sort(byCode) }))
        .sort((a, b) => byCode(a.group, b.group));
}

/**
 * Rows of a group distribution: each group with its count and the cohorts of the group that occur in
 * the cohort distribution (with their own counts). Both distributions must count the same patients.
 * Without group distribution or group mapping (older gateway) every cohort is a row of its own.
 * A cohort the mapping does not list is a row of its own, unless the group distribution has a group with its code.
 * Rows and the cohorts of a row are ordered by count (descending), ties by display.
 */
export function buildCohortGroupRows(
    groupDistribution: DistributionConceptsCount<Coding> | undefined,
    cohortDistribution: DistributionConceptsCount<Coding>,
    groups?: CohortGroup[],
) : CohortGroupRow[] {
    const cohorts : CohortGroupRowCohort[] = cohortDistribution.elements.map((element) => ({
        coding: element.key,
        count: element.value.count,
        percent: element.value.percent,
    }));

    if (!groupDistribution || !groups) {
        return cohorts
            .sort(byCountAndLabel)
            .map((cohort) => ownRow(cohort));
    }

    const { groupOf, membersOf } = indexGroups(groups);
    const rows : CohortGroupRow[] = [];
    const rowOf = new Map<string, CohortGroupRow>();

    for (const element of groupDistribution.elements) {
        if (!rowOf.has(codeOf(element.key))) {
            const row : CohortGroupRow = {
                coding: element.key,
                count: element.value.count,
                percent: element.value.percent,
                children: [],
                members: [...(membersOf.get(codeOf(element.key)) ?? [])],
            };

            rows.push(row);
            rowOf.set(codeOf(element.key), row);
        }
    }

    for (const cohort of cohorts) {
        const group = groupOf.get(codeOf(cohort.coding)) ?? cohort.coding;
        const row = rowOf.get(codeOf(group));

        if (row) {
            row.children.push(cohort);
            addCoding(row.members, cohort.coding);
        } else {
            const created = ownRow(cohort);

            rows.push(created);
            rowOf.set(codeOf(cohort.coding), created);
        }
    }

    return rows
        .map((row) => ({ ...row, children: row.children.sort(byCountAndLabel) }))
        .sort(byCountAndLabel);
}

/**
 * The number of cohort groups of a cohort summary, or undefined when the gateway sends no group
 * distribution or the groups do not combine cohorts (one group per cohort, as with an empty catalogue).
 */
export function countCohortGroups(summary: {
    cohortDistribution: DistributionConceptsCount<Coding>,
    groupDistribution?: DistributionConceptsCount<Coding>
}) : number | undefined {
    const count = summary.groupDistribution?.elements.length;

    return count !== undefined && count < summary.cohortDistribution.elements.length ? count : undefined;
}

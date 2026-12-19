import type { ITool, IToolContext } from '../types';
import type { ICohortGroup, IDisplayCoding, ISiteCohorts } from '../dip/types';
import { getCachedSiteTotal, getSiteCohortCatalog } from '../dip/queries';
import { describeDataSchema } from './schemas';

/** Cohorts listed for the model; a site with more is told to ask for the code. */
const MAX_COHORTS = 50;
/**
 * Bytes of the grouped cohort list, so that describe_data stays below the agent loop's limit for a tool
 * result (8 KB, of which the rest of the result takes about 2.3 KB).
 */
const MAX_GROUPED_LIST_BYTES = 5000;

/** Without care mode at the site, research users must not be pointed to it. */
function singlePatients(careAvailable: boolean): string {
    return careAvailable ?
        'Query views are aggregates only; single patients need the care-mode tools where they are offered, and treatment recommendations cannot be given.' :
        'Only aggregates are available; single-patient questions and treatment recommendations cannot be answered.';
}

/** How the cohort result filter works, for a use case counting `unit`s (patient or case); `example` is a cohort name. */
function cohortFilter(unit: 'patient' | 'case', example: string): string {
    return [
        `Each ${unit} record can belong to one or more cohorts; a cohort is one published study or data collection, and the source cohort is the study whose data built the record.`,
        `A cohort is not a criterion but a result filter: run_query takes cohorts (codes from the list below), and the count and every view of that query then cover only ${unit}s in at least one of these cohorts.`,
        `With cohorts, criteria may be {} to count all ${unit}s of the cohorts. Match user names such as "${example}" to these codes; never invent a code.`,
    ].join(' ');
}

/** How cohort groups are listed and used, for a use case counting `unit`s. */
function cohortGroupNote(unit: 'patient' | 'case'): string {
    return [
        'The cohorts are listed in groups (a group is a collection such as all sub-studies of one database): an entry with cohorts is a group with its member cohorts, an entry without is a single cohort.',
        'For space, the cohorts of the largest groups may be listed by code only, without name.',
        'Filtering by a whole group means passing all its cohort codes; the group code alone does the same, run_query expands it to all cohorts of the group.',
        `A ${unit} in several cohorts of a group counts once.`,
    ].join(' ');
}

/** The cohorts of the site, or undefined when DIP cannot list them (no cohort support, no permission, unreachable). */
async function siteCohorts(ctx: IToolContext): Promise<ISiteCohorts | undefined> {
    try {
        return await getSiteCohortCatalog(ctx);
    } catch {
        return undefined;
    }
}

type ListedGroup = IDisplayCoding | ICohortGroup | (IDisplayCoding & { cohorts: string[] });

function jsonBytes(value: unknown): number {
    return Buffer.byteLength(JSON.stringify(value), 'utf8');
}

/** A group with its cohorts (`named`: with their names, else codes only); a cohort without group (group code = cohort code) as the cohort only. */
function listedGroup(group: ICohortGroup, named: boolean): ListedGroup {
    const [first] = group.cohorts;

    if (group.cohorts.length === 1 && first?.code === group.code) {
        return first;
    }

    return named ? group : {
        code: group.code,
        display: group.display,
        cohorts: group.cohorts.map((cohort) => cohort.code),
    };
}

/**
 * The groups of the site in at most MAX_GROUPED_LIST_BYTES: every group with the codes of its cohorts, and
 * with their names for as many groups as fit, smallest groups first. Groups that do not fit even with codes
 * only (the last ones) are counted as omitted cohorts.
 */
function listedGroups(groups: ICohortGroup[]): { cohorts: ListedGroup[], cohortsOmitted?: number } {
    const listed = groups.map((group) => listedGroup(group, false));
    let omitted = 0;

    while (listed.length > 0 && jsonBytes(listed) > MAX_GROUPED_LIST_BYTES) {
        listed.pop();
        omitted += groups[listed.length]!.cohorts.length;
    }

    let bytes = jsonBytes(listed);
    const bySize = listed.map((_, index) => index).sort((a, b) => groups[a]!.cohorts.length - groups[b]!.cohorts.length);

    for (const index of bySize) {
        const named = listedGroup(groups[index]!, true);
        const extra = jsonBytes(named) - jsonBytes(listed[index]);

        if (bytes + extra <= MAX_GROUPED_LIST_BYTES) {
            listed[index] = named;
            bytes += extra;
        }
    }

    return omitted > 0 ? { cohorts: listed, cohortsOmitted: omitted } : { cohorts: listed };
}

/** The cohort list for the model: grouped when DIP sends groups, else flat. */
function cohortList(site: ISiteCohorts) {
    if (site.groups) {
        return listedGroups(site.groups);
    }

    return {
        cohorts: site.cohorts.slice(0, MAX_COHORTS),
        ...(site.cohorts.length > MAX_COHORTS ? { cohortsOmitted: site.cohorts.length - MAX_COHORTS } : {}),
    };
}

export function createDescribeDataTool(careAvailable = false): ITool {
    return {
        name: 'describe_data',
        label: 'Datenmodell beschreiben',
        description: 'Describe the criteria, aggregate views, count units, and limitations of the selected MTB or RD data model, and the cohorts (studies) at this site with their codes. Call this before constructing an unfamiliar query or a question about a study or cohort.',
        schema: describeDataSchema,
        async run(ctx) {
            const site = await siteCohorts(ctx);
            const total = getCachedSiteTotal(ctx.useCase);
            const unit = ctx.useCase === 'mtb' ? 'patient' : 'case';
            const cohortInfo = {
                cohortFilter: cohortFilter(unit, ctx.useCase === 'mtb' ? 'MSK-CHORD' : 'LIRICAL'),
                ...(site?.groups ? { cohortGroups: cohortGroupNote(unit) } : {}),
                ...(site ?
                    cohortList(site) :
                    { cohorts: 'unavailable: DIP did not list the cohorts of this site, so cohort filters cannot be used' }),
            };

            if (ctx.useCase === 'mtb') {
                return {
                    useCase: 'mtb',
                    criteria: 'diagnoses (ICD-10-GM), morphologies (ICD-O-3-M), genes (HGNC ids with SNV/CNV/Fusion details), drugs (ATC with recommended/used usage), and responses (RECIST). Lists combine with OR, different fields with AND. Gene and drug items have an explicit and/or operator.',
                    ...cohortInfo,
                    views: 'demographics counts patients; tumor-diagnostics counts diagnoses/histology codings; medication counts recommendations or therapies; gene-alterations counts variant occurrences per entity/alteration row (no overall variant total); therapy-responses counts response assessments, where one therapy can count once per supporting alteration, not patients; survival-statistics reports median days per group; cohorts counts patients per cohort (memberships) or per source cohort (source), where a patient in several cohorts counts in each, so percentages can add up to more than 100 %.',
                    limitations: `No topography, grading, TMB, MSI, or HPO criteria. Therapy responses may be empty. ${singlePatients(careAvailable)}`,
                    siteTotal: total,
                    siteTotalKnown: total !== undefined,
                };
            }

            return {
                useCase: 'rd',
                criteria: [
                    'diagnoses (ORPHA, ICD-10-GM, or Alpha-ID-SE), hpo (HPO), and variants (HGNC gene and/or cDNA, gDNA, protein changes).',
                    'Values within a category combine with OR, categories with AND, and fields inside one variant with AND.',
                    'ORPHA and ICD-10-GM diagnoses expand to all descendants and to the mapped codes of the other system',
                    '(ORPHA to the ICD-10-GM categories it lists, ICD-10-GM to the Orphanet concepts that list it):',
                    'ORPHA:558 Marfan-Syndrom matches every Q87.4 case, including Loeys-Dietz.',
                    'Such a count is a search population, not an exact prevalence of the named disease.',
                    'Alpha-ID-SE codes match exactly.',
                ].join(' '),
                ...cohortInfo,
                views: 'demographics counts cases; diagnostics counts diagnosis or HPO code occurrences, so its percentages use coding totals rather than cases; cohorts counts cases per cohort (memberships) or per source cohort (source), where a case in several cohorts counts in each, so percentages can add up to more than 100 %.',
                limitations: `No ACMG class/criteria, zygosity, segregation analysis, inheritance, or significance criteria. Clinic records carry no cohorts. ${singlePatients(careAvailable)}`,
                siteTotal: total,
                siteTotalKnown: total !== undefined,
            };
        },
        summarize: () => 'Datenmodell beschrieben',
    };
}

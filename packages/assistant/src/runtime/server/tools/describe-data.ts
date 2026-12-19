import type { ITool, IToolContext } from '../types';
import type { IDisplayCoding } from '../dip/types';
import { getCachedSiteTotal, getSiteCohorts } from '../dip/queries';
import { describeDataSchema } from './schemas';

/** Cohorts listed for the model; a site with more is told to ask for the code. */
const MAX_COHORTS = 50;

/** Without care mode at the site, research users must not be pointed to it. */
function singlePatients(careAvailable: boolean): string {
    return careAvailable ?
        'Query views are aggregates only; single patients need the care-mode tools where they are offered, and treatment recommendations cannot be given.' :
        'Only aggregates are available; single-patient questions and treatment recommendations cannot be answered.';
}

/** The cohorts of the site, or undefined when DIP cannot list them (no cohort support, no permission, unreachable). */
async function siteCohorts(ctx: IToolContext): Promise<IDisplayCoding[] | undefined> {
    try {
        return await getSiteCohorts(ctx);
    } catch {
        return undefined;
    }
}

export function createDescribeDataTool(careAvailable = false): ITool {
    return {
        name: 'describe_data',
        label: 'Datenmodell beschreiben',
        description: 'Describe the criteria, aggregate views, count units, and limitations of the selected MTB or RD data model; for MTB also the cohorts (studies) at this site with their codes. Call this before constructing an unfamiliar query or a question about a study or cohort.',
        schema: describeDataSchema,
        async run(ctx) {
            if (ctx.useCase === 'mtb') {
                const cohorts = await siteCohorts(ctx);
                const total = getCachedSiteTotal(ctx.useCase);

                return {
                    useCase: 'mtb',
                    criteria: 'diagnoses (ICD-10-GM), morphologies (ICD-O-3-M), genes (HGNC ids with SNV/CNV/Fusion details), drugs (ATC with recommended/used usage), and responses (RECIST). Lists combine with OR, different fields with AND. Gene and drug items have an explicit and/or operator.',
                    cohortFilter: [
                        'Each patient record can belong to one or more cohorts; a cohort is one published study or data collection, and the source cohort is the study whose data built the record.',
                        'A cohort is not a criterion but a result filter: run_query takes cohorts (codes from the list below), and the count and every view of that query then cover only patients in at least one of these cohorts.',
                        'With cohorts, criteria may be {} to count all patients of the cohorts. Match user names such as "MSK-CHORD" to these codes; never invent a code.',
                    ].join(' '),
                    ...(cohorts ?
                        {
                            cohorts: cohorts.slice(0, MAX_COHORTS),
                            ...(cohorts.length > MAX_COHORTS ? { cohortsOmitted: cohorts.length - MAX_COHORTS } : {}),
                        } :
                        { cohorts: 'unavailable: DIP did not list the cohorts of this site, so cohort filters cannot be used' }),
                    views: 'demographics counts patients; tumor-diagnostics counts diagnoses/histology codings; medication counts recommendations or therapies; gene-alterations counts variant occurrences per entity/alteration row (no overall variant total); therapy-responses counts response assessments, where one therapy can count once per supporting alteration, not patients; survival-statistics reports median days per group; cohorts counts patients per cohort (memberships) or per source cohort (source), where a patient in several cohorts counts in each, so percentages can add up to more than 100 %.',
                    limitations: `No topography, grading, TMB, MSI, or HPO criteria. Therapy responses may be empty. ${singlePatients(careAvailable)}`,
                    siteTotal: total,
                    siteTotalKnown: total !== undefined,
                };
            }

            const total = getCachedSiteTotal(ctx.useCase);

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
                views: 'demographics counts cases; diagnostics counts diagnosis or HPO code occurrences, so its percentages use coding totals rather than cases.',
                limitations: `No ACMG class/criteria, zygosity, segregation analysis, inheritance, or significance criteria. RD records have no cohorts. ${singlePatients(careAvailable)}`,
                siteTotal: total,
                siteTotalKnown: total !== undefined,
            };
        },
        summarize: () => 'Datenmodell beschrieben',
    };
}

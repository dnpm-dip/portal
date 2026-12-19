/*
 * Copyright (c) 2024.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

export enum QueryFilterURLKey {
    DIAGNOSIS_CODE = 'diagnosis[code]',
    THERAPY_IMPLEMENTED = 'therapy[medication]',
    THERAPY_RECOMMENDED = 'therapyRecommendation[medication]',
    COHORT_CODE = 'cohort[code]',
}

export enum QuerySortURLKey {
    GENE_ALTERATIONS = 'geneAlterationSort',
    THERAPY_RESPONSES = 'therapyResponseSort',
    COARSE_THERAPY_RESPONSES = 'coarseTherapyResponseSort',
}

import { sortKey, stepWeight } from './rank';
import { labelOrder, modalityOrder } from './types';
import type { 
    MatchLabel, 
    RankPool, 
    RankRow, 
    WeightProfile, 
} from './types';

/** Upper bound on scores OUTSIDE the union pool (not on its entries). */
export function bound(pool: RankPool, profile: WeightProfile): number {
    let numerator = 0;
    let W = 0;

    for (const modality of modalityOrder[profile.useCase]) {
        const w = stepWeight(profile.weights[modality] ?? 0);

        numerator += w * (pool.tau[modality] ?? 1);
        W += w;
    }

    if (W === 0) {
        throw new RangeError('At least one modality must have a positive weight');
    }

    return numerator / W;
}

/** `shown` is the filtered, locally sorted top `limit`, using the preset's sort mode. */
export function needsRequery(pool: RankPool, profile: WeightProfile, shown: readonly RankRow[]): boolean {
    const excessiveTies = Object.values(pool.tieOverflow).some((count) => count > 200);

    if (profile.allModalitiesMustMatch || excessiveTies) {
        return true;
    }

    const min = labelOrder[profile.minLabel ?? 'LOW'];
    const outside = (Object.keys(labelOrder) as MatchLabel[])
        .filter((label) => labelOrder[label] >= min && pool.outsideCounts[label] > 0);

    if (outside.length === 0) {
        return false;
    }

    const k = profile.limit ?? 50;

    if (shown.length < k) {
        return true;
    }

    const top = shown.slice(0, k);
    const B = sortKey(bound(pool, profile));

    const sortMode = profile.sortMode ?? (profile.useCase === 'MTB' &&
        (profile.preset === 'BALANCED' || profile.preset === 'THERAPY_COURSE') ? 'SCORE' : 'LABEL');

    if (sortMode === 'SCORE') {
        return B >= sortKey(top[k - 1]!.S);
    }

    return outside.some((label) => top.some((row) => labelOrder[row.label] < labelOrder[label] ||
        (row.label === label && sortKey(row.S) <= B)));
}

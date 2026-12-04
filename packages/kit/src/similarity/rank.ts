import { labelOrder, modalityOrder } from './types';
import type {
    Modality,
    ModalityScore,
    RankPool,
    RankRow,
    SortMode,
    WeightProfile,
    WeightStep,
} from './types';

export function stepWeight(step: WeightStep): number {
    const weight = [0, 1, 3, 5][step];

    if (typeof weight === 'undefined') {
        throw new RangeError('Weight step must be an integer from 0 to 3');
    }

    return weight;
}

export function aggregate(modalities: Partial<Record<Modality, ModalityScore>>, profile: WeightProfile) {
    let W = 0;
    let S = 0;
    let C = 0;

    for (const modality of modalityOrder[profile.useCase]) {
        const w = stepWeight(profile.weights[modality] ?? 0);

        W += w;

        const score = modalities[modality];

        if (score?.assessable && score.s !== null) {
            S += w * (score.g ?? 0);
            C += w;
        }
    }

    if (W === 0) {
        throw new RangeError('At least one modality must have a positive weight');
    }

    return { S: S / W, C: C / W };
}

export function sortKey(score: number): number {
    return Math.floor(score * 1e9 + 0.5);
}

/** Compare Unicode code points, including supplementary-plane patient ids. */
function compareIds(a: string, b: string): number {
    const left = Array.from(a, (value) => value.codePointAt(0)!);
    const right = Array.from(b, (value) => value.codePointAt(0)!);

    for (const [index, value] of left.entries()) {
        if (typeof right[index] === 'undefined') {
            return 1;
        }

        if (value !== right[index]) {
            return value - right[index]!;
        }
    }

    return left.length - right.length;
}

export function compareRows(a: RankRow, b: RankRow, sortMode: SortMode): number {
    const label = sortMode === 'LABEL' ? labelOrder[b.label] - labelOrder[a.label] : 0;

    return label || sortKey(b.S) - sortKey(a.S) || compareIds(a.patientId, b.patientId);
}

/** Recompute every pooled row, retaining details and never mutating the response. */
export function rerank<T extends RankRow>(pool: RankPool<T>, profile: WeightProfile, sortMode: SortMode): T[] {
    const W = modalityOrder[profile.useCase].reduce((sum, m) => sum + stepWeight(profile.weights[m] ?? 0), 0);

    if (W === 0) {
        throw new RangeError('At least one modality must have a positive weight');
    }

    return pool.entries.map((row) => {
        const scores = aggregate(row.modalities, profile);
        const modalities = { ...row.modalities };

        for (const modality of modalityOrder[profile.useCase]) {
            const previous = modalities[modality];

            if (previous) {
                const step = profile.weights[modality] ?? 0;
                const w = stepWeight(step);

                modalities[modality] = {
                    ...previous,
                    ...{
                        step, 
                        w, 
                        contribution: previous.assessable ? w * (previous.g ?? 0) / W : 0, 
                    },
                };
            }
        }

        return {
            ...row, 
            ...scores, 
            modalities, 
        };
    }).sort((a, b) => compareRows(a, b, sortMode))
        .map((row, index) => ({ ...row, rank: index + 1 }));
}

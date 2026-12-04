import { describe, expect, it } from 'vitest';
import {
    aggregate,
    bound,
    compareRows,
    effectiveProfile,
    needsRequery,
    rerank,
    sortKey,
    stepWeight,
} from '../../src';
import type {
    MatchLabel,
    Modality,
    RankPool,
    RankRow,
    WeightProfile,
    WeightStep,
} from '../../src';

const mtb: WeightProfile = {
    useCase: 'MTB',
    weights: {
        entity: 2, 
        molecular: 3, 
        biomarker: 2, 
        therapy: 0, 
        clinical: 1, 
    }, 
};
const rd: WeightProfile = {
    useCase: 'RD',
    weights: {
        diagnosis: 0, 
        phenotype: 3, 
        genotype: 2, 
        clinical: 1, 
    }, 
};
const order: Modality[] = ['entity', 'molecular', 'biomarker', 'therapy', 'clinical'];
function row(id: string, values: (number | null)[], label: MatchLabel = 'HIGH', profile = mtb): RankRow {
    const modalities = Object.fromEntries((profile.useCase === 'MTB' ? order : ['diagnosis', 'phenotype', 'genotype', 'clinical'])
        .map((m, i) => [m, {
            s: values[i] ?? null, 
            g: values[i] ?? null, 
            assessable: values[i] != null, 
        }]));

    return {
        patientId: id, 
        label, 
        rank: 1, 
        modalities, 
        ...aggregate(modalities, profile), 
    };
}
function pool(entries: RankRow[] = []): RankPool {
    return {
        entries,
        tau: {},
        tieOverflow: {},
        outsideCounts: {
            HIGH: 0, 
            MEDIUM: 0, 
            LOW: 0, 
            NONE: 0, 
        }, 
    };
}

describe('similarity ranker', () => {
    it('reproduces the aggregate and coverage vectors M1-M10 and R1-R9', () => {
        const examples: [WeightProfile, (number | null)[], number, number][] = [
            [mtb, [.7, .4, 1, null, .92], .668333, 1],
            [mtb, [0, .35 / 2.825, .5, null, .34], .204956, 1],
            [mtb, [.7, 1.3 / 3.85, null, null, .92], .392359, .75],
            [mtb, [.7, null, null, null, .64], .228333, .333333],
            [{ ...mtb, weights: { ...mtb.weights, biomarker: 1 } }, [0, 0, 0, null, .06], .006, 1],
            [{ ...mtb, weights: { ...mtb.weights, biomarker: 1 } }, [.7, .5, 1, null, .88], .648, 1],
            [{
                ...mtb,
                weights: {
                    entity: 0, 
                    molecular: 3, 
                    biomarker: 3, 
                    therapy: 0, 
                    clinical: 1, 
                }, 
            }, [.4, 1, 1, null, .2], .927273, 1],
            [{
                ...mtb,
                weights: {
                    entity: 2, 
                    molecular: 2, 
                    biomarker: 1, 
                    therapy: 3, 
                    clinical: 1, 
                }, 
            }, [.7, 1.35 / 2.825, 0, 2 / 3, .84], .592843, 1],
            [{
                ...mtb,
                weights: {
                    entity: 2, 
                    molecular: 2, 
                    biomarker: 2, 
                    therapy: 2, 
                    clinical: 1, 
                }, 
            }, [1, 0, 1, 0, .94], .533846, 1],
            [{ ...mtb, weights: { ...mtb.weights, biomarker: 1 } }, [1, .6 / 2.7, 0, null, .92], .503111, 1],
            [rd, [null, 1, 1, 1], 1, 1],
            [rd, [null, .518519, .7, .25], .549177, 1],
            [rd, [null, 0, null, .5], .055556, .666667],
            [{
                ...rd,
                weights: {
                    diagnosis: 0, 
                    phenotype: 2, 
                    genotype: 3, 
                    clinical: 1, 
                }, 
            }, [null, .777778, .7, .5], .703704, 1],
            [rd, [null, .912707, .3, .5], .662615, 1],
            [{
                ...rd,
                weights: {
                    diagnosis: 0, 
                    phenotype: 2, 
                    genotype: 3, 
                    clinical: 1, 
                }, 
            }, [null, .901961, .3, .75], .550654, 1],
            [rd, [null, 1, 1, .5], .944444, 1],
            [{
                ...rd,
                weights: {
                    diagnosis: 3, 
                    phenotype: 2, 
                    genotype: 1, 
                    clinical: 1, 
                }, 
            }, [1, .823846, .7, .25], .842154, 1],
            [{
                ...rd,
                weights: {
                    diagnosis: 0, 
                    phenotype: 2, 
                    genotype: 3, 
                    clinical: 1, 
                }, 
            }, [null, null, .7, .5], .444444, .666667],
        ];

        for (const [profile, values, S, C] of examples) {
            const result = row('P', values, 'HIGH', profile);

            expect(Math.abs(result.S - S)).toBeLessThan(1e-6);
            expect(Math.abs(result.C - C)).toBeLessThan(1e-6);
        }

        expect([0, 1, 2, 3].map((s) => stepWeight(s as WeightStep))).toEqual([0, 1, 3, 5]);
        expect(() => aggregate({}, { useCase: 'MTB', weights: {} })).toThrow(RangeError);
        expect(() => stepWeight(4 as WeightStep)).toThrow(RangeError);
        expect(() => rerank(pool(), { useCase: 'MTB', weights: {} }, 'SCORE')).toThrow(RangeError);
        expect(() => bound(pool(), { useCase: 'MTB', weights: {} })).toThrow(RangeError);
    });

    it('uses integer keys, content labels and code-point patient ids', () => {
        expect(sortKey(.49230769230769234)).toBe(492307692);
        expect(sortKey(.5000000005)).toBe(500000001);

        const a = {
            ...row('a', [1, 1, 1, 1, 1]), 
            S: .5000000001, 
            label: 'LOW' as const, 
        };
        const b = {
            ...a, 
            patientId: 'b', 
            S: .5000000002, 
            label: 'HIGH' as const, 
        };

        expect(compareRows(a, b, 'SCORE')).toBeLessThan(0);
        expect(compareRows(a, b, 'LABEL')).toBeGreaterThan(0);
        expect(compareRows({ ...a, patientId: '\uE000' }, { ...a, patientId: '\u{10000}' }, 'SCORE')).toBeLessThan(0);
        expect(compareRows(a, a, 'SCORE')).toBe(0);
    });

    it('reproduces M12 and re-queries at equality after integer quantisation', () => {
        const p = pool();

        p.tau = {
            entity: .7, 
            molecular: .2, 
            biomarker: .5, 
            clinical: .8, 
        };
        p.outsideCounts.LOW = 1;

        const profile: WeightProfile = {
            ...mtb, 
            weights: { ...mtb.weights, therapy: 1 }, 
            limit: 1, 
            sortMode: 'SCORE', 
        };

        expect(bound(p, profile)).toBeCloseTo(6.4 / 13, 12);

        const last = { ...row('P', [1, 1, 1, 1, 1]), S: bound(p, profile) };

        expect(needsRequery(p, profile, [last])).toBe(true);
        expect(needsRequery(p, profile, [{ ...last, S: last.S + 1e-8 }])).toBe(false);
        expect(needsRequery(p, profile, [])).toBe(true);
    });

    it('handles LABEL outside counts, minimum label, exhausted pools and overflow', () => {
        const p = pool();

        p.tau = Object.fromEntries(order.map((m) => [m, 0]));
        p.outsideCounts.HIGH = 1;

        const profile: WeightProfile = {
            ...mtb, 
            limit: 1, 
            sortMode: 'LABEL', 
        };
        const high = row('H', [1, 1, 1, 1, 1]);
        const low = { ...high, label: 'LOW' as const };

        expect(needsRequery(p, profile, [low])).toBe(true);
        expect(needsRequery(p, profile, [high])).toBe(false);
        expect(needsRequery(p, profile, [{ ...high, S: 0 }])).toBe(true);
        expect(needsRequery(p, {
            ...profile, 
            sortMode: undefined, 
            preset: 'BALANCED', 
        }, [low])).toBe(false);
        p.outsideCounts.HIGH = 0;
        p.outsideCounts.NONE = 1;
        expect(needsRequery(p, profile, [])).toBe(false);
        expect(needsRequery(p, { ...profile, minLabel: 'NONE' }, [])).toBe(true);
        p.tieOverflow.entity = 200;
        expect(needsRequery(p, profile, [high])).toBe(false);
        p.tieOverflow.entity = 201;
        expect(needsRequery(p, profile, [high])).toBe(true);
        expect(needsRequery(pool(), { ...profile, allModalitiesMustMatch: true }, [high])).toBe(true);
    });

    it('merges preset maps, preserves explicit false/zero and does not mutate inputs', () => {
        const preset = {
            weights: { entity: 2, molecular: 3 }, 
            pools: { solved: true, unsolved: false }, 
            limit: 50, 
        };
        const overrides = {
            weights: { entity: 0, molecular: 3 }, 
            pools: { solved: false, unsolved: true }, 
            limit: 1, 
        };

        expect(effectiveProfile(preset, overrides)).toEqual(overrides);
        expect(effectiveProfile(preset, { limit: undefined })).toEqual(preset);
        expect(effectiveProfile(preset, { weights: { entity: 0 } }).weights).toEqual({ entity: 0, molecular: 3 });
        expect(preset.weights.entity).toBe(2);
    });

    it('property: unchanged weights preserve order and zero steps remove influence', () => {
        let seed = 4242;
        const random = () => {
            seed = (seed * 16807) % 2147483647;

            return seed / 2147483647; 
        };

        for (const useCase of ['MTB', 'RD'] as const) {
            const base = useCase === 'MTB' ? mtb : rd;
            const mods: Modality[] = useCase === 'MTB' ? order : ['diagnosis', 'phenotype', 'genotype', 'clinical'];

            for (const _trial of Array.from({ length: 60 })) {
                const profile = { ...base, weights: Object.fromEntries(mods.map((m) => [m, Math.floor(random() * 3) + 1])) } as WeightProfile;
                const entries = Array.from({ length: 25 }, (_, i) => row(String(i), mods.map(() => (random() < .2 ? null : random())), (['HIGH', 'MEDIUM', 'LOW', 'NONE'] as const)[i % 4]!, profile));
                const p = pool(entries);

                for (const mode of ['LABEL', 'SCORE'] as const) {
                    const expected = [...entries].sort((a, b) => compareRows(a, b, mode));
                    const before = JSON.stringify(p);
                    const ranked = rerank(p, profile, mode);

                    expect(ranked.map((r) => r.patientId)).toEqual(expected.map((r) => r.patientId));
                    expect(ranked.map((r) => r.rank)).toEqual(Array.from({ length: 25 }, (_, i) => i + 1));
                    expect(JSON.stringify(p)).toBe(before);
                }

                const disabled = mods[0]!;

                profile.weights = { ...profile.weights, [disabled]: 0 };

                const original = entries[0]!;
                const changed = {
                    ...original.modalities,
                    [disabled]: {
                        s: 1, 
                        g: 1, 
                        assessable: true, 
                    }, 
                };

                expect(aggregate(original.modalities, profile)).toEqual(aggregate(changed, profile));
            }
        }
    });

    it('property: outside candidates bounded by tau never exceed the bound', () => {
        let seed = 913;
        const random = () => {
            seed = (seed * 16807) % 2147483647;

            return seed / 2147483647; 
        };

        for (const _trial of Array.from({ length: 200 })) {
            const p = pool();
            const profile: WeightProfile = { ...mtb, weights: { ...mtb.weights, therapy: 1 } };

            p.tau = Object.fromEntries(order.filter((m) => m !== 'therapy').map((m) => [m, random()]));

            const outside = row('outside', order.map((m) => random() * (p.tau[m] ?? 1)), 'HIGH', profile);

            expect(outside.S).toBeLessThanOrEqual(bound(p, profile));
        }

        // Pool entries can exceed B: exhausted lists have tau=0 even for perfect matches.
        const exhausted = pool([row('perfect', [1, 1, 1, 1, 1])]);

        exhausted.tau = Object.fromEntries(order.map((m) => [m, 0]));
        expect(bound(exhausted, mtb)).toBe(0);
        expect(exhausted.entries[0]!.S).toBe(1);
    });
});

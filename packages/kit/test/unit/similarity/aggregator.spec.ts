import { describe, expect, it } from 'vitest';
import { createAggregatorRegistry, rerank, weightedSumAggregator } from '../../../src';
import {
    descriptor,
    pool,
    profile,
    row,
} from './helpers';

describe('aggregator registry', () => {
    it('has a weighted sum built-in, rejects duplicates, and isolates registrations', () => {
        const one = createAggregatorRegistry();
        const two = createAggregatorRegistry();

        expect(one.get('WEIGHTED_SUM').kind).toBe('WEIGHTED_SUM');
        expect(() => one.register(weightedSumAggregator)).toThrow('already registered');

        const custom = {
            ...weightedSumAggregator,
            kind: 'CUSTOM',
            needsRequery: () => false,
        };

        one.register(custom);
        expect(one.get('CUSTOM')).toBe(custom);
        expect(two.get('CUSTOM').needsRequery(profile(), profile(), { pool: null }, descriptor())).toBe(true);
        one.get('WEIGHTED_SUM').kind = 'changed';
        expect(two.get('WEIGHTED_SUM').kind).toBe('WEIGHTED_SUM');
    });
    it.each(['METRIC_TOTAL', 'UNKNOWN'])('%s is server-only and retains server aggregates', (kind) => {
        const aggregator = createAggregatorRegistry().get(kind);
        const candidate = row('P', [.2, .3, null, null, .5]);
        const d = descriptor();
        const p = profile();

        expect(aggregator.aggregate(candidate, p, d)).toEqual({
            S: candidate.S,
            C: candidate.C,
            perModality: candidate.modalities.map(({ w, contribution }) => ({ w, contribution })),
        });
        expect(aggregator.needsRequery(p, p, { pool: pool([candidate]) }, d)).toBe(true);
    });
    it('uses a registered custom aggregator in rerank', () => {
        const registry = createAggregatorRegistry();

        registry.register({
            kind: 'CUSTOM',
            aggregate: (r) => ({
                S: 1 - r.S,
                C: null,
                perModality: r.modalities.map(() => ({ w: null, contribution: null })),
            }),
            needsRequery: () => false,
        });

        const d = descriptor(['x']);
        const p = profile([1], d);
        const ranked = rerank(pool([row('a', [.9], 'HIGH', p, d), row('b', [.1], 'HIGH', p, d)], d), p, d, registry.get('CUSTOM'));

        expect(ranked.map((r) => r.patientId)).toEqual(['b', 'a']);
    });
});

import type { Aggregator, AggregatorRegistry } from './types';
import { weightedSumAggregator } from './weighted-sum';

export function createAggregatorRegistry(): AggregatorRegistry {
    const aggregators = new Map<string, Aggregator>();
    const registry: AggregatorRegistry = {
        register(aggregator) {
            if (aggregators.has(aggregator.kind)) {
                throw new Error(`Aggregator already registered: ${aggregator.kind}`);
            }

            aggregators.set(aggregator.kind, aggregator);
        },
        get(kind) {
            return aggregators.get(kind) ?? {
                kind,
                aggregate: (row, _profile, descriptor) => ({
                    S: row.S,
                    C: row.C,
                    perModality: descriptor.modalities.map(({ id }) => {
                        const score = row.modalities.find((modality) => modality.modality === id);

                        return { w: score?.w ?? null, contribution: score?.contribution ?? null };
                    }),
                }),
                needsRequery: () => true,
            };
        },
    };

    // Each registry owns its built-in entry as well as all custom entries.
    registry.register({ ...weightedSumAggregator });

    return registry;
}

import { compareSimilarityIds } from './rank';
import type {
    KitDescriptor,
    KitParameter,
    KitProfile,
    KitProfileOverrides,
} from './types';

/** Canonical states for known query features; ON entries are omitted. */
export function canonicalSimilarityFeatureStates(states: Record<string, string>, queryFeatures?: readonly { id: string }[]) {
    const ids = queryFeatures ? new Set(queryFeatures.map(({ id }) => id)) : undefined;

    return Object.fromEntries(Object.keys(states).sort(compareSimilarityIds)
        .filter((id) => (!ids || ids.has(id)) && (states[id] === 'MUST' || states[id] === 'IGNORE')).map((id) => [id, states[id]!]));
}

/** Preset defaults are patient-dependent. Adopt result.request after every response.
 * Supply overrides.limit from config.limits.defaultLimit on initial load.
 */
export function effectiveProfile(
    descriptor: KitDescriptor,
    presetId: string,
    overrides: KitProfileOverrides,
    presetFeatureStates: Record<string, Record<string, string>>,
    filters: readonly KitParameter[],
): KitProfile {
    const preset = descriptor.presets.find(({ id }) => id === presetId);

    if (!preset) {
        throw new RangeError(`Unknown preset: ${presetId}`);
    }

    const parameters = Object.fromEntries([...descriptor.parameters, ...filters].map((spec) => {
        const sources = [overrides.parameters, preset.values];
        const source = sources.find((values) => values && Object.hasOwn(values, spec.id) && typeof values[spec.id] !== 'undefined');
        let value = source ? source[spec.id] : spec.default;

        if (spec.kind === 'STRING_LIST' && Array.isArray(value)) {
            value = [...new Set(value as string[])].sort(compareSimilarityIds);
        }

        return [spec.id, value];
    }));

    return {
        metric: descriptor.id,
        preset: presetId,
        parameters,
        featureStates: canonicalSimilarityFeatureStates(overrides.featureStates ?? presetFeatureStates[presetId] ?? {}),
        minLabel: overrides.minLabel ?? descriptor.defaultMinLabel,
        limit: overrides.limit ?? 50,
    };
}

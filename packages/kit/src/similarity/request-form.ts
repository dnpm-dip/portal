import { canonicalSimilarityFeatureStates, normalizeParameterValue } from './profile';
import type { KitExplanationRequest, KitProfile, KitRequestInput } from './types';

export const similarityContract = 'v0.3';

/** JSON equality ignores object member order, retaining array order. */
export function similarityJsonEqual(a: unknown, b: unknown): boolean {
    if (a === b) {
        return true;
    }

    if (a === null || b === null || typeof a !== 'object' || typeof b !== 'object') {
        return false;
    }

    if (Array.isArray(a) || Array.isArray(b)) {
        return Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((value, i) => similarityJsonEqual(value, b[i]));
    }

    const left = a as Record<string, unknown>;
    const right = b as Record<string, unknown>;

    return Object.keys(left).length === Object.keys(right).length &&
        Object.keys(left).every((key) => Object.hasOwn(right, key) && similarityJsonEqual(left[key], right[key]));
}

export function buildSearchRequest(input: KitRequestInput) {
    const { descriptor, profile } = input;
    const preset = descriptor.presets.find(({ id }) => id === profile.preset);

    if (!preset) {
        throw new RangeError(`Unknown preset: ${profile.preset}`);
    }

    const parameters: Record<string, unknown> = {};

    if (!input.afterPresetChange) {
        for (const spec of [...descriptor.parameters, ...(input.filters ?? [])]) {
            const baseline = normalizeParameterValue(spec, Object.hasOwn(preset.values, spec.id) ? preset.values[spec.id] : spec.default);

            const value = profile.parameters[spec.id];

            if (spec.visibility !== 'HIDDEN' && typeof value !== 'undefined' && !similarityJsonEqual(value, baseline)) {
                parameters[spec.id] = value;
            }
        }
    }

    return {
        contract: input.contract ?? similarityContract,
        useCase: input.useCase,
        indexPatientId: input.indexPatientId,
        metric: profile.metric,
        preset: profile.preset,
        parameters,
        ...(!input.afterPresetChange ? { featureStates: canonicalSimilarityFeatureStates(profile.featureStates, input.queryFeatures) } : {}),
        minLabel: profile.minLabel,
        limit: profile.limit,
    };
}

/**
 * `ranked` is the profile the shown list was re-ranked with; it equals the applied
 * profile when no local re-ranking happened, in particular whenever `result.pool` is null.
 */
export function buildExplanationRequest(input: KitRequestInput & { ranked: KitProfile, patientId: string }): KitExplanationRequest {
    const rerank: Record<string, unknown> = {};

    for (const parameter of input.descriptor.parameters) {
        if (parameter.kind === 'WEIGHT_STEP' && !similarityJsonEqual(input.ranked.parameters[parameter.id], input.profile.parameters[parameter.id])) {
            rerank[parameter.id] = input.ranked.parameters[parameter.id];
        }
    }

    return {
        ...buildSearchRequest({ ...input, afterPresetChange: false }),
        featureStates: canonicalSimilarityFeatureStates(input.profile.featureStates, input.queryFeatures),
        rerank,
        patientId: input.patientId,
    };
}

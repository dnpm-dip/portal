import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildExplanationRequest, similarityContract } from '../../../src';

function read(name: string) {
    return JSON.parse(readFileSync(new URL(`../../../../http-kit/test/fixtures/similarity/${name}.json`, import.meta.url), 'utf8'));
}

describe('explanation request form', () => {
    it.each(['mtb', 'rd'])('reproduces the %s example byte for byte from the applied search profile', (uc) => {
        const result = read(`${uc}-search-result`);
        const expected = read(`${uc}-explanation-request`);
        const config = read(`${uc}-config`);
        const descriptor = config.metrics.find((metric: { id: string }) => metric.id === result.metric)!;
        const ranked = { ...result.request, parameters: { ...result.request.parameters, ...(uc === 'mtb' ? { 'weight.clinical': 2 } : {}) } };
        const input = {
            useCase: result.useCase,
            indexPatientId: result.indexPatientId,
            descriptor,
            profile: result.request,
            ranked,
            patientId: uc === 'mtb' ? 'MTB-P1' : expected.patientId,
            filters: config.filters,
            queryFeatures: result.queryFeatures,
            afterPresetChange: true,
        };

        expect(similarityContract).toBe('v0.3');
        expect(JSON.stringify(buildExplanationRequest(input))).toBe(JSON.stringify(expected));
        expect(buildExplanationRequest({ ...input, ranked: result.request }).rerank).toEqual({});

        const weights = descriptor.parameters.filter((parameter: { kind: string }) => parameter.kind === 'WEIGHT_STEP');
        const reversed = Object.fromEntries([...weights].reverse().map((parameter: { id: string }) => [parameter.id, { b: 2, a: 1 }]));
        const changed = buildExplanationRequest({ ...input, ranked: { ...ranked, parameters: reversed } });

        expect(Object.keys(changed.rerank)).toEqual(weights.map((parameter: { id: string }) => parameter.id));

        const equal = buildExplanationRequest({
            ...input,
            profile: {
                ...result.request,
                parameters: Object.fromEntries(weights.map((parameter: { id: string }) => [parameter.id, { a: 1, b: 2 }])),
            },
            ranked: { ...ranked, parameters: reversed },
        });

        expect(equal.rerank).toEqual({});
    });
});

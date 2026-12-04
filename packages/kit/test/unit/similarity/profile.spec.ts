import { describe, expect, it } from 'vitest';
import { buildSearchRequest, effectiveProfile, similarityJsonEqual } from '../../../src';
import type { KitParameter } from '../../../src';
import { descriptor } from './helpers';

describe('effectiveProfile and request form', () => {
    const d = descriptor(['x']);

    d.parameters.push({
        id: 'list',
        kind: 'STRING_LIST',
        modality: null,
        default: [],
    });
    d.presets[0]!.values = { 'weight.x': 2, enabled: true };

    const filters: KitParameter[] = [{
        id: 'enabled',
        kind: 'BOOLEAN',
        modality: null,
        default: false,
    }];

    it('applies defaults, preset values, overrides, and patient-specific states without mutation', () => {
        const overrides = {
            parameters: {
                'weight.x': 0,
                enabled: false,
                list: ['\u{10000}', 'a', '\uE000', 'a'],
            },
        };
        const before = JSON.stringify(overrides);
        const result = effectiveProfile(d, 'test-preset', overrides, {
            'test-preset': {
                z: 'MUST',
                a: 'IGNORE',
                on: 'ON',
            },
        }, filters);

        expect(result.parameters).toEqual({
            'weight.x': 0,
            list: ['a', '\uE000', '\u{10000}'],
            enabled: false,
        });
        expect(result.featureStates).toEqual({ a: 'IGNORE', z: 'MUST' });
        expect(result.minLabel).toBe('LOW');
        expect(result.limit).toBe(50);
        expect(JSON.stringify(overrides)).toBe(before);
        expect(effectiveProfile(d, 'test-preset', { featureStates: {} }, { 'test-preset': { a: 'MUST' } }, filters).featureStates).toEqual({});
        expect(effectiveProfile(d, 'test-preset', {}, {}, filters).parameters).toEqual({
            'weight.x': 2,
            list: [],
            enabled: true,
        });
        expect(() => effectiveProfile(d, 'missing', {}, {}, [])).toThrow();
    });
    it('writes byte-exact preset and override forms with descriptor/filter order and canonical states', () => {
        const profile = effectiveProfile(d, 'test-preset', {
            parameters: { 'weight.x': 0, enabled: false },
            featureStates: {
                z: 'MUST',
                absent: 'MUST',
                on: 'ON',
                a: 'IGNORE',
            },
        }, {}, filters);
        const input = {
            useCase: 'RD' as const,
            indexPatientId: 'Q',
            descriptor: d,
            profile,
            filters,
            queryFeatures: [{ id: 'z' }, { id: 'on' }, { id: 'a' }],
        };

        expect(JSON.stringify(buildSearchRequest(input))).toBe('{"contract":"v0.2","useCase":"RD","indexPatientId":"Q","metric":"test","preset":"test-preset","parameters":{"weight.x":0,"enabled":false},"featureStates":{"a":"IGNORE","z":"MUST"},"minLabel":"LOW","limit":50}');
        expect(JSON.stringify(buildSearchRequest({ ...input, afterPresetChange: true }))).toBe('{"contract":"v0.2","useCase":"RD","indexPatientId":"Q","metric":"test","preset":"test-preset","parameters":{},"minLabel":"LOW","limit":50}');
        expect(Object.keys(buildSearchRequest(input).parameters)).toEqual(['weight.x', 'enabled']);
    });
    it('compares JSON recursively without depending on member order', () => {
        expect(similarityJsonEqual({ a: [1, { x: 2, y: 3 }], b: null }, { b: null, a: [1, { y: 3, x: 2 }] })).toBe(true);
        expect(similarityJsonEqual([1, 2], [2, 1])).toBe(false);
        expect(similarityJsonEqual({ a: null }, { b: null })).toBe(false);
        expect(similarityJsonEqual(null, {})).toBe(false);
    });
});

import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
    describe,
    expect,
    expectTypeOf,
    it,
} from 'vitest';
import {
    buildSearchRequest,
    effectiveProfile,
    rerank,
    weightedSumAggregator,
} from '@dnpm-dip/kit';
import {
    SimilarityAPI,
    createSimilaritySchemas,
    mtbSimilarityOverviewSchema,
    mtbSimilaritySummarySchema,
    parseIndexPatientView,
    parseSearchRequest,
    parseSearchResult,
    parseSimilarityConfig,
    rdSimilarityOverviewSchema,
    rdSimilaritySummarySchema,
    searchRequestSchema,
} from '../../../src';
import type {
    MtbSimilarityOverview,
    MtbSimilaritySummary,
    SearchRequest,
    SearchResult,
} from '../../../src';
import { createFakeClient, fakeResponse } from '../../../src/testing';

const directory = fileURLToPath(new URL('../../fixtures/similarity/', import.meta.url));
function read(name: string) {
    return JSON.parse(readFileSync(join(directory, name), 'utf8'));
}
function schemas(uc: string, strict = true) {
    return uc === 'RD' ? createSimilaritySchemas({
        summary: rdSimilaritySummarySchema,
        overview: rdSimilarityOverviewSchema,
        strict,
    }) :
        createSimilaritySchemas({
            summary: mtbSimilaritySummarySchema,
            overview: mtbSimilarityOverviewSchema,
            strict,
        });
}
function sortKeys(value: unknown): unknown {
    if (Array.isArray(value)) {
        return value.map(sortKeys);
    }

    if (value !== null && typeof value === 'object') {
        return Object.fromEntries(Object.entries(value).sort(([a], [b]) => a.localeCompare(b)).map(([key, item]) => [key, sortKeys(item)]));
    }

    return value;
}
function memberOrder(parsed: unknown, json: unknown) {
    if (Array.isArray(parsed) && Array.isArray(json)) {
        parsed.forEach((value, i) => memberOrder(value, json[i]));
    } else if (parsed !== null && json !== null && typeof parsed === 'object' && typeof json === 'object') {
        expect(Object.keys(parsed)).toEqual(Object.keys(json));

        for (const [key, value] of Object.entries(parsed)) {
            memberOrder(value, (json as Record<string, unknown>)[key]);
        }
    }
}
function parseFixture(name: string, json: any): unknown {
    if (json === null || typeof json !== 'object' || Array.isArray(json)) {
        throw new Error(`Unknown similarity fixture shape: ${name}`);
    }

    if ('config' in json && 'view' in json && 'result' in json) {
        const set = schemas(json.config.useCase);

        return {
            config: set.config.parse(json.config),
            view: set.indexPatientView.parse(json.view),
            result: set.searchResult.parse(json.result),
        };
    }

    const set = name.startsWith('mtb-') || name.startsWith('rd-') ? schemas(json.useCase) : createSimilaritySchemas({ strict: true });

    if ('defaultMetric' in json) {
        return set.config.parse(json);
    }

    if ('defaultPreset' in json) {
        return set.indexPatientView.parse(json);
    }

    if ('counts' in json) {
        return set.searchResult.parse(json);
    }

    if ('indexPatientId' in json && 'parameters' in json) {
        return set.searchRequest.parse(json);
    }

    throw new Error(`Unknown similarity fixture shape: ${name}`);
}

describe('similarity wire contract', () => {
    const directories = [directory, ...(process.env.SIMILARITY_FIXTURES_EXTRA ? [process.env.SIMILARITY_FIXTURES_EXTRA] : [])];

    for (const root of directories) {
        const files = readdirSync(root).filter((name) => name.endsWith('.json')).sort();

        it(`has JSON fixtures in ${root}`, () => expect(files.length).toBeGreaterThan(0));

        for (const name of files) {
            it(`strictly round-trips ${join(root, name)}`, () => {
                const json = JSON.parse(readFileSync(join(root, name), 'utf8'));
                const parsed = parseFixture(name, json);

                expect(sortKeys(parsed)).toEqual(sortKeys(json));
                memberOrder(parsed, json);
            });
        }
    }

    it('dispatches in-memory fixtures by content and uses generic schemas for unprefixed results', () => {
        const json: SearchResult = {
            contract: 'v0.2',
            useCase: 'MTB',
            indexPatientId: 'Q',
            metric: 'generic',
            resources: {},
            request: {
                metric: 'generic',
                preset: 'default',
                parameters: {},
                featureStates: {},
                minLabel: 'NONE',
                limit: 1,
            },
            queryFeatures: [],
            queryAssessable: {},
            labelLegend: null,
            counts: {
                checked: 1,
                eligible: 1,
                returned: 1,
                byLabel: { NONE: 1 },
            },
            overview: { hits: 1 },
            pool: null,
            results: [{
                patientId: 'a',
                rank: 1,
                label: 'NONE',
                S: .5,
                C: null,
                explanation: null,
                modalities: [],
                summary: { id: 'a' },
            }],
            warnings: [],
        };

        const parsed = parseFixture('x.json', json);

        expect(sortKeys(parsed)).toEqual(sortKeys(json));
        memberOrder(parsed, json);
        expect(() => parseFixture('mtb-x.json', json)).toThrow();
        expect(() => parseFixture('unknown.json', {})).toThrow('Unknown similarity fixture shape: unknown.json');
    });
    it.each([
        ['mtb-config.json', 'mtb-arbitrary.json'],
        ['rd-index-patient.json', 'rd-arbitrary.json'],
        ['mtb-search-request.json', 'request.json'],
        ['rd-search-result.json', 'rd-arbitrary.json'],
        ['unseen-total.json', 'bundle.json'],
    ])('dispatches %s by shape under %s', (source, name) => {
        const json = read(source);
        const parsed = parseFixture(name, json);

        expect(sortKeys(parsed)).toEqual(sortKeys(json));
        memberOrder(parsed, json);
    });
    it.each(['mtb', 'rd'])('accepts %s wire models directly in all kit entry points', (uc) => {
        const json = read(`${uc}-search-result.json`);
        const result = schemas(json.useCase).searchResult.parse(json);
        const config = parseSimilarityConfig(read(`${uc}-config.json`));
        const descriptor = config.metrics.find(({ id }) => id === result.metric)!;
        const p: Parameters<typeof rerank>[0] = result.pool!;
        const profile: Parameters<typeof weightedSumAggregator.aggregate>[1] = result.request;
        const d: Parameters<typeof effectiveProfile>[0] = descriptor;
        const { filters } = config;
        const states: Parameters<typeof effectiveProfile>[3] = parseIndexPatientView(read(`${uc}-index-patient.json`)).presetFeatureStates;

        expect(effectiveProfile(d, profile.preset, profile, states, filters)).toEqual(profile);

        const ranked = rerank(p, profile, d, weightedSumAggregator);

        expect(ranked.map((r) => r.patientId)).toEqual(result.results.map((r) => r.patientId));

        for (const row of ranked) {
            const wire = result.results.find((r) => r.patientId === row.patientId)!;

            expect(row.S).toBe(wire.S);
            expect(row.C).toBe(wire.C);
            expect(row.modalities).toEqual(wire.modalities);
        }

        expectTypeOf(result).toExtend<SearchResult>();

        const request: Parameters<typeof buildSearchRequest>[0] = {
            useCase: result.useCase,
            indexPatientId: result.indexPatientId,
            descriptor,
            profile,
            filters,
            queryFeatures: result.queryFeatures,
        };

        expect(buildSearchRequest(request).metric).toBe(result.metric);
    });
    it.each(['mtb', 'rd'])('reproduces the %s contract request form byte for byte', (uc) => {
        const request = read(`${uc}-search-request.json`);
        const config = parseSimilarityConfig(read(`${uc}-config.json`));
        const view = parseIndexPatientView(read(`${uc}-index-patient.json`));
        const descriptor = config.metrics.find(({ id }) => id === request.metric)!;
        const profile = effectiveProfile(descriptor, request.preset, request, view.presetFeatureStates, config.filters);
        const actual = buildSearchRequest({
            useCase: request.useCase,
            indexPatientId: request.indexPatientId,
            descriptor,
            profile,
            filters: config.filters,
            queryFeatures: view.queryFeatures,
            afterPresetChange: uc === 'rd',
        });

        expect(JSON.stringify(actual)).toBe(JSON.stringify(request));
    });
    it('strips unknown fields, rejects them strictly, and keeps arbitrary extra objects', () => {
        const json = read('mtb-search-result.json');

        json.results[0].modalities[0].explanation.extra = { future: { anything: true } };
        expect(schemas('MTB').searchResult.parse(json).results[0]!.modalities[0]!.explanation.extra).toEqual({ future: { anything: true } });
        json.results[0].modalities[0].explanation.unknown = true;
        json.results[0].summary.sex.unknown = true;
        json.unknown = true;

        const parsed = schemas('MTB', false).searchResult.parse(json);

        expect(parsed).not.toHaveProperty('unknown');
        expect(parsed.results[0]!.summary.sex).not.toHaveProperty('unknown');
        expect(parsed.results[0]!.modalities[0]!.explanation).not.toHaveProperty('unknown');
        expect(() => schemas('MTB').searchResult.parse(json)).toThrow();
    });
    it('rejects unknown keys at each depth, including adapter summary and overview objects', () => {
        for (const path of [['results', 0, 'summary', 'sex'], ['overview', 'bestResponse'], ['request'], ['results', 0, 'modalities', 0, 'explanation', 'matches', 0, 'query']]) {
            const json = read('mtb-search-result.json');
            let target = json;

            for (const key of path) {
                target = target[key];
            }

            target.unexpected = true;
            expect(() => schemas('MTB').searchResult.parse(json)).toThrow();
        }
    });
    it('requires nullable fields, accepts unbounded scores and free contract strings', () => {
        const json = read('mtb-search-result.json');

        json.contract = 'v9';
        json.results[0].S = 1.1;
        expect(parseSearchResult(json).contract).toBe('v9');
        delete json.results[0].C;
        expect(() => parseSearchResult(json)).toThrow();

        const missingSummary = read('mtb-search-result.json');

        delete missingSummary.results[0].summary.genes;
        expect(() => schemas('MTB', false).searchResult.parse(missingSummary)).toThrow();
        expect(() => schemas('MTB').searchResult.parse(missingSummary)).toThrow();
        expect(parseSearchRequest({
            ...read('rd-search-request.json'),
            metric: null,
            featureStates: null,
        }).metric).toBeNull();
    });
    it('reads unknown parameter/aggregation kinds and rejects wrong closed enums and JSON types', () => {
        const config = read('mtb-config.json');

        config.metrics[0].aggregation.kind = 'FUTURE';
        config.metrics[0].parameters[0].kind = 'SLIDER_2D';
        expect(schemas('MTB').config.parse(config).metrics[0]!.aggregation.kind).toBe('FUTURE');
        config.metrics[0].parameters[0].visibility = 'FUTURE';
        expect(() => schemas('MTB').config.parse(config)).toThrow();
        expect(() => parseSearchRequest({ ...read('mtb-search-request.json'), useCase: 'mtb' })).toThrow();

        const json = read('mtb-search-result.json');

        json.warnings = [{
            code: 123,
            text: 'Warnung',
            items: [],
        }];
        expect(() => parseSearchResult(json)).toThrow();
        json.warnings = [];
        json.results[0].modalities[0].explanation.matches[0].relation.tone = 'FUTURE';
        expect(() => parseSearchResult(json)).toThrow();
    });
    it('requires JSON value fields and keeps arbitrary aggregation payloads', () => {
        const config = read('mtb-config.json');

        delete config.metrics[0].parameters[0].default;
        expect(() => schemas('MTB').config.parse(config)).toThrow();

        const result = read('mtb-search-result.json');

        result.pool.aggregation = { future: { retained: [1, true, null] } };
        expect(schemas('MTB').searchResult.parse(result).pool!.aggregation).toEqual(result.pool.aggregation);
    });
    it('keeps summary/overview generics in inferred and named types', () => {
        const set = createSimilaritySchemas({ summary: mtbSimilaritySummarySchema, overview: mtbSimilarityOverviewSchema });
        const result = set.searchResult.parse(read('mtb-search-result.json'));

        expectTypeOf(result).toExtend<SearchResult<MtbSimilaritySummary, MtbSimilarityOverview>>();
        expectTypeOf(result.results[0]!.summary.ageBand).toEqualTypeOf<null>();
    });
});

describe('SimilarityAPI', () => {
    it.each(['mtb', 'rd'])('passes %s paths, methods, responses and request bodies through', async (uc) => {
        const config = read(`${uc}-config.json`);
        const index = read(`${uc}-index-patient.json`);
        const result = read(`${uc}-search-result.json`);
        const request: SearchRequest = searchRequestSchema.parse(read(`${uc}-search-request.json`));
        const client = createFakeClient({
            baseURL: 'http://fake.test/api/',
            handlers: {
                [`GET /api/${uc}/similarity/config`]: () => config,
                [`GET /api/${uc}/similarity/patients/:id`]: () => index,
                [`POST /api/${uc}/similarity/searches`]: () => result,
            },
        });
        const api = new SimilarityAPI({ client, useCase: uc });

        expect(await api.getConfig()).toEqual(config);
        expect(await api.getIndexPatient('patient/1 ?')).toEqual(index);

        const before = JSON.stringify(request);

        expect(await api.search(request)).toEqual(result);
        expect(JSON.stringify(request)).toBe(before);
        expect(client.requests.map((r) => [r.method, new URL(r.url).pathname])).toEqual([
            ['GET', `/api/${uc}/similarity/config`],
            ['GET', `/api/${uc}/similarity/patients/patient%2F1%20%3F`],
            ['POST', `/api/${uc}/similarity/searches`],
        ]);
        expect(client.requests[2]?.body).toEqual(request);
        expect(new URL(client.requests[1]!.url).search).toBe('');
        await api.getIndexPatient('patient/1 ?', 'metric /?');
        expect(new URL(client.requests[3]!.url).search).toBe('?metric=metric%20%2F%3F');
        await api.getIndexPatient('id', '');
        expect(new URL(client.requests[4]!.url).search).toBe('?metric=');
    });

    it.each([400, 403, 404, 409, 503])('preserves HTTP error status %s on every operation', async (status) => {
        const client = createFakeClient({ handlers: { '*': () => fakeResponse(status, { issues: [{ details: 'Unavailable' }] }) } });
        const api = new SimilarityAPI({ client, useCase: 'mtb' });

        await expect(api.getConfig()).rejects.toMatchObject({ status });
        await expect(api.getIndexPatient('missing')).rejects.toMatchObject({ status });
        await expect(api.search(searchRequestSchema.parse(read('mtb-search-request.json')))).rejects.toMatchObject({ status });
    });
});

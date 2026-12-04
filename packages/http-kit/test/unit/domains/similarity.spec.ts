import { readFileSync, readdirSync } from 'node:fs';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { aggregate, rerank } from '@dnpm-dip/kit';
import {
    SimilarityAPI,
    indexPatientViewSchema,
    parseSearchResult,
    searchRequestSchema,
    searchResultSchema,
    similarityConfigSchema,
} from '../../../src';
import type { SearchRequest } from '../../../src';
import { createFakeClient, fakeResponse } from '../../../src/testing';

const directory = fileURLToPath(new URL('../../fixtures/similarity/', import.meta.url));
function read(name: string) {
    return JSON.parse(readFileSync(join(directory, name), 'utf8'));
}
function schemaFor(name: string) {
    if (name.includes('index-patient')) {
        return indexPatientViewSchema;
    }

    if (name.includes('search-request')) {
        return searchRequestSchema;
    }

    if (name.includes('search-result')) {
        return searchResultSchema;
    }

    if (name.includes('config')) {
        return similarityConfigSchema;
    }

    throw new Error(`Unknown similarity fixture filename: ${name}`);
}

describe('similarity wire contract', () => {
    const directories = [directory, ...(process.env.SIMILARITY_FIXTURES_EXTRA ? [process.env.SIMILARITY_FIXTURES_EXTRA] : [])];

    for (const root of directories) {
        const files = readdirSync(root).filter((name) => name.endsWith('.json')).sort();

        it(`has JSON fixtures in ${root}`, () => expect(files.length).toBeGreaterThan(0));

        for (const name of files) {
            it(`validates ${join(root, name)}`, () => {
                const json = JSON.parse(readFileSync(join(root, name), 'utf8'));

                const parsed = schemaFor(basename(name)).parse(json);

                expect(parsed).toBeDefined();

                if (root === directory) {
                    expect(parsed).toEqual(json);
                }
            });
        }
    }

    it.each(['mtb', 'rd'])('provides complete %s examples with six rows and all labels', (uc) => {
        const result = parseSearchResult(read(`${uc}-search-result.json`));

        expect(result.results.length).toBeGreaterThanOrEqual(6);
        expect(new Set(result.results.map((r) => r.label))).toEqual(new Set(['HIGH', 'MEDIUM', 'LOW', 'NONE']));
        expect(result.pool.entries.some((r) => Object.values(r.modalities).some((m) => !m.assessable))).toBe(true);

        if (uc !== 'mtb') {
            return;
        }

        const rungs = result.pool.entries.flatMap((r) => Object.values(r.modalities).flatMap((m) => (
            m.detail.type === 'mtb-molecular' ? m.detail.matches.map((match) => match.rung) : []
        )));

        expect(new Set(rungs)).toEqual(new Set([1, 2, 3, 4]));
    });

    it.each(['mtb', 'rd'])('uses %s wire models directly with the kit ranker', (uc) => {
        const result = parseSearchResult(read(`${uc}-search-result.json`));
        const profile = { ...result.request, weights: result.request.weights! };
        const ranked = rerank(result.pool, profile, 'LABEL');

        expect(ranked.map((r) => r.patientId)).toEqual(result.results.map((r) => r.patientId));

        for (const row of ranked) {
            expect(aggregate(row.modalities, profile)).toEqual({ S: row.S, C: row.C });
        }

        const switched = { ...profile, weights: { ...profile.weights, clinical: 3 as const } };
        const changed = rerank(result.pool, switched, 'LABEL');

        for (const row of changed) {
            const W = Object.values(row.modalities).reduce((sum, m) => sum + m.w, 0);

            expect(row.modalities.clinical?.step).toBe(3);
            expect(row.modalities.clinical?.w).toBe(5);
            expect(row.modalities.clinical?.contribution).toBe(5 * row.modalities.clinical!.g! / W);
        }
    });

    it('strips unknown fields recursively while preserving exact numeric values', () => {
        const json = read('mtb-search-result.json');

        json.extra = true;
        json.results[0].extra = true;
        json.results[0].modalities.molecular.detail.extra = true;

        const parsed = parseSearchResult(json);

        expect(parsed).not.toHaveProperty('extra');
        expect(parsed.results[0]).not.toHaveProperty('extra');
        expect(parsed.results[0]?.modalities.molecular?.detail).not.toHaveProperty('extra');
        expect(parsed.results[0]?.S).toBe(json.results[0].S);
    });

    it.each([
        ['contract', 'V0'], 
        ['useCase', 'mtb'], 
        ['indexEvent', 'current'], 
        ['preset', 'balanced'],
        ['minLabel', 'HIGH'], 
        ['entityGranularity', 'category'], 
        ['phenotypeMode', 'symmetric'],
    ])('rejects invalid request enum %s', (field, value) => {
        expect(() => searchRequestSchema.parse({ ...read('mtb-search-request.json'), [field]: value })).toThrow();
    });

    it('rejects invalid detail discriminators, labels, weight steps and scores', () => {
        const json = read('mtb-search-result.json');

        json.results[0].modalities.molecular.detail.type = 'molecular';
        expect(() => parseSearchResult(json)).toThrow();
        expect(() => searchRequestSchema.parse({ ...read('mtb-search-request.json'), weights: { entity: 4 } })).toThrow();

        const rd = read('rd-search-result.json');

        rd.results[0].label = 'high';
        expect(() => parseSearchResult(rd)).toThrow();
        rd.results[0].label = 'HIGH';
        rd.results[0].S = 1.1;
        expect(() => parseSearchResult(rd)).toThrow();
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
    });

    it.each([400, 403, 404, 409, 503])('preserves HTTP error status %s on every operation', async (status) => {
        const client = createFakeClient({ handlers: { '*': () => fakeResponse(status, { issues: [{ details: 'Unavailable' }] }) } });
        const api = new SimilarityAPI({ client, useCase: 'mtb' });

        await expect(api.getConfig()).rejects.toMatchObject({ status });
        await expect(api.getIndexPatient('missing')).rejects.toMatchObject({ status });
        await expect(api.search(searchRequestSchema.parse(read('mtb-search-request.json')))).rejects.toMatchObject({ status });
    });
});

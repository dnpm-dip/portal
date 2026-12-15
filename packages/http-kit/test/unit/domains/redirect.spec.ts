import type { ClientError } from 'hapic';
import { isClientError } from 'hapic';
import { describe, expect, it } from 'vitest';
import { extractAPIClientErrorIssues } from '../../../src/client';
import type { HTTPClient } from '../../../src/client';
import { PreparedQueryAPI, ValidationAPI } from '../../../src/domains';
import { createFakeClient, fakeResponse } from '../../../src/testing';

const useCase = 'mtb';

const calls : [string, (client: HTTPClient) => Promise<unknown>][] = [
    ['codeSystem.getMany', (client) => client.codeSystem.getMany()],
    ['codeSystem.getOne', (client) => client.codeSystem.getOne('urn:cs')],
    ['valueSet.getMany', (client) => client.valueSet.getMany()],
    ['valueSet.getOne', (client) => client.valueSet.getOne('urn:vs')],
    ['site.getItems', (client) => client.site.getItems(useCase)],
    ['query.getOne', (client) => client.query.getOne(useCase, 'q-1')],
    ['query.getPatientFilter', (client) => client.query.getPatientFilter(useCase, 'q-1')],
    ['preparedQuery.create', (client) => new PreparedQueryAPI({ client, useCase }).create({ name: 'Neu', criteria: {} })],
    ['preparedQuery.getOne', (client) => new PreparedQueryAPI({ client, useCase }).getOne('pq-1')],
    ['preparedQuery.getMany', (client) => new PreparedQueryAPI({ client, useCase }).getMany()],
    ['preparedQuery.update', (client) => new PreparedQueryAPI({ client, useCase }).update('pq-1', { name: 'Neu', criteria: {} })],
    ['preparedQuery.delete', (client) => new PreparedQueryAPI({ client, useCase }).delete('pq-1')],
    ['validation.getReportInfo', (client) => new ValidationAPI({ client, useCase }).getReportInfo()],
    ['validation.getReport', (client) => new ValidationAPI({ client, useCase }).getReport('p-1')],
    ['validation.getPatientRecord', (client) => new ValidationAPI({ client, useCase }).getPatientRecord('p-1')],
];

async function catchError(promise: Promise<unknown>) : Promise<ClientError> {
    const error = await promise.then(() => undefined, (e) => e);

    if (!isClientError(error)) {
        throw new Error('expected the call to reject with a client error');
    }

    return error;
}

describe.each(calls)('%s', (_name, call) => {
    it('should reject a redirect instead of resolving its body', async () => {
        const client = createFakeClient({ handlers: { '*': () => fakeResponse(302, { entries: [], size: 0 }) } });

        const error = await catchError(call(client));

        expect(error.status).toBe(302);
        expect(error.request?.headers).toBeUndefined();
        expect(client.requests).toHaveLength(1);
    });

    it('should resolve the body of a successful response', async () => {
        const client = createFakeClient({ handlers: { '*': () => fakeResponse(201, { id: 'x' }) } });

        await expect(call(client)).resolves.toEqual({ id: 'x' });
    });

    it('should keep rejecting a 4xx with the backend issues', async () => {
        const client = createFakeClient({ handlers: { '*': () => fakeResponse(404, { issues: [{ severity: 'error', details: 'Nicht gefunden' }] }) } });

        const error = await catchError(call(client));

        expect(error.status).toBe(404);
        expect(extractAPIClientErrorIssues(error)[0]?.details).toBe('Nicht gefunden');
    });
});

describe('response error hooks', () => {
    it('should retry a 401 through the hook and resolve the retried response', async () => {
        let attempts = 0;

        const client = createFakeClient({
            handlers: {
                'GET /mtb/sites': () => {
                    attempts += 1;

                    return attempts === 1 ? fakeResponse(401) : { local: { code: 'site-a' }, others: [] };
                },
            },
        });

        client.on('responseError', (error) => client.request(error.request));

        await expect(client.site.getItems(useCase)).resolves.toEqual({ local: { code: 'site-a' }, others: [] });
        expect(client.requests).toHaveLength(2);
    });

    it('should not run the hook for a redirect', async () => {
        let hookCalls = 0;

        const client = createFakeClient({ handlers: { '*': () => fakeResponse(302) } });

        client.on('responseError', (error) => {
            hookCalls += 1;

            throw error;
        });

        await catchError(client.site.getItems(useCase));

        expect(hookCalls).toBe(0);
    });
});

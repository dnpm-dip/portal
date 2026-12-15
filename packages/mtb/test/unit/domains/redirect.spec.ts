import { extractAPIClientErrorIssues } from '@dnpm-dip/http-kit';
import { fakeResponse } from '@dnpm-dip/http-kit/testing';
import { describe, expect, it } from 'vitest';
import type { MTBAPIClient } from '../../../src/runtime/core/http-client';
import { createModuleClient } from '../../utils';

const calls : [string, (client: MTBAPIClient) => Promise<unknown>][] = [
    ['query.submit', (client) => client.query.submit({ criteria: {} })],
    ['query.getOne', (client) => client.query.getOne('q-1')],
    ['query.update', (client) => client.query.update('q-1', { criteria: {} })],
    ['query.getDiagnosisFilter', (client) => client.query.getDiagnosisFilter('q-1')],
    ['query.getTherapyImplementedFilter', (client) => client.query.getTherapyImplementedFilter('q-1')],
    ['query.getTherapyRecommendedFilter', (client) => client.query.getTherapyRecommendedFilter('q-1')],
    ['query.getPatients', (client) => client.query.getPatients('q-1')],
    ['query.getPatientRecord', (client) => client.query.getPatientRecord('q-1', 'p-1')],
    ['query.getKaplanMeierStatistics', (client) => client.query.getKaplanMeierStatistics('q-1')],
    ['query.getTherapyResponses', (client) => client.query.getTherapyResponses('q-1')],
    ['query.getCoarseTherapyResponses', (client) => client.query.getCoarseTherapyResponses('q-1')],
    ['query.getGeneAlterationInfos', (client) => client.query.getGeneAlterationInfos('q-1')],
    ['query.getGeneAlterationDistributions', (client) => client.query.getGeneAlterationDistributions('q-1')],
    ['query.getTumorDiagnostics', (client) => client.query.getTumorDiagnostics('q-1')],
    ['query.getMedication', (client) => client.query.getMedication('q-1')],
    ['query.getDemographics', (client) => client.query.getDemographics('q-1')],
    ['kaplanMeier.getOptions', (client) => client.kaplanMeier.getOptions()],
];

describe.each(calls)('mtb %s', (_name, call) => {
    it('should reject a redirect instead of resolving its body', async () => {
        const { client, moduleClient } = createModuleClient({ '*': () => fakeResponse(302, { entries: [], size: 0 }) });

        await expect(call(moduleClient)).rejects.toMatchObject({ status: 302 });
        expect(client.requests).toHaveLength(1);
    });

    it('should resolve the body of a successful response', async () => {
        const { moduleClient } = createModuleClient({ '*': () => fakeResponse(201, { id: 'x' }) });

        await expect(call(moduleClient)).resolves.toEqual({ id: 'x' });
    });

    it('should keep rejecting a 4xx with the backend issues', async () => {
        const { moduleClient } = createModuleClient({ '*': () => fakeResponse(404, { issues: [{ severity: 'error', details: 'Nicht gefunden' }] }) });

        const error = await call(moduleClient).then(() => undefined, (e) => e);

        expect(error).toMatchObject({ status: 404 });
        expect(extractAPIClientErrorIssues(error)[0]?.details).toBe('Nicht gefunden');
    });
});

import { expect, it, vi } from 'vitest';
import { flushPromises } from '@vue/test-utils';
import { SimilarityAPI } from '@dnpm-dip/http-kit';
import { createFakeClient, fakeResponse } from '@dnpm-dip/http-kit/testing';
import { mountComponent } from '../../../src/testing';
import { DSimilarityWorkspace } from '../../../src/components/similarity';
import { cases } from './helpers';

const sample = cases[0];

it.each([
    [400, 'Ungültiger Wert: limit', 'Ungültiger Wert: limit'],
    [403, 'Forbidden: Zugriff verweigert', 'Zugriff verweigert'],
    [403, null, 'Die Daten konnten nicht geladen werden.'],
    [404, 'Not found: Patient nicht gefunden: stale-id', 'Patient nicht gefunden: stale-id'],
    [404, 'Patient nicht gefunden: stale-id', 'Patient nicht gefunden: stale-id'],
    [409, 'Unsupported contract, supported: v0.3', 'Unsupported contract, supported: v0.3'],
    [500, 'Server error: similarity service failed', 'similarity service failed'],
    [503, 'Similarity index not ready', 'Similarity index not ready'],
    [503, 'Similarity service not available', 'Similarity service not available'],
    [400, 'Bad request: Ungültiger Wert: limit', 'Ungültiger Wert: limit'],
    [409, 'Conflict: Inkompatibler Vertrag', 'Inkompatibler Vertrag'],
    [503, 'Service unavailable: Index wird aufgebaut', 'Index wird aufgebaut'],
] as const)('G3 HTTP %s displays only the issue after a status prefix: %s', async (status, details, expected) => {
    vi.useFakeTimers();

    const client = createFakeClient({
        handlers: {
            'GET /mtb/similarity/config': () => sample.config,
            'GET /mtb/similarity/patients/:id': () => fakeResponse(status, details === null ? undefined : { issues: [{ severity: 'error', details }] }),
        },
    });
    const api = new SimilarityAPI({ client, useCase: 'mtb' });
    const { wrapper } = mountComponent(DSimilarityWorkspace, {
        api,
        useCase: 'MTB',
        patientId: 'stale-id',
    });

    try {
        await flushPromises();
        await vi.runAllTimersAsync();
        await flushPromises();
        expect(wrapper.findAll('p').some((p) => p.text() === expected)).toBe(true);

        if (details && details !== expected) {
            expect(wrapper.text()).not.toContain(details);
        }

        expect(client.requests.filter((r) => r.url.includes('/patients/'))).toHaveLength(status === 503 ? 6 : 1);
    } finally {
        wrapper.unmount();
        vi.useRealTimers();
    }
});

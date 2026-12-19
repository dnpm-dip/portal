import { enableAutoUnmount, flushPromises } from '@vue/test-utils';
import {
    afterEach,
    describe,
    expect,
    it,
} from 'vitest';
import { Suspense, defineComponent, h } from 'vue';
import { QueryRequestMode } from '@dnpm-dip/http-kit';
import type { CodeSystem, ValueSet } from '@dnpm-dip/http-kit';
import MSearchForm from '../../../src/runtime/components/core/search/MSearchForm.vue';
import type { QuerySession } from '../../../src/runtime/domains';
import { mountModuleComponent } from '../../utils';

enableAutoUnmount(afterEach);

const session : QuerySession = {
    id: 'q-1',
    submittedAt: '2026-01-01T00:00:00Z',
    querier: 'querier-1',
    mode: { code: 'local' },
    expiresAfter: 600,
    lastUpdate: '2026-01-01T00:00:00Z',
    peers: [],
};

const valueSet : ValueSet = {
    name: 'value-set',
    title: 'Value Set',
    uri: 'value-set',
    date: '2026-01-01',
    codings: [],
};

const codeSystem : CodeSystem = {
    name: 'code-system',
    title: 'Code System',
    uri: 'code-system',
    concepts: [],
};

/**
 * MSearchForm declares `async setup()`, so Vue only renders it inside a
 * Suspense boundary.
 */
function mountForm(props: Record<string, unknown> = {}) {
    const Host = defineComponent({ setup: () => () => h(Suspense, null, { default: () => h(MSearchForm, props) }) });

    return mountModuleComponent(Host, {}, {
        'POST /mtb/queries': () => session,
        'GET /coding/valuesets': () => valueSet,
        'GET /coding/codesystems': () => codeSystem,
    });
}

describe('MSearchForm', () => {
    it('should refuse a federated query without criteria', async () => {
        const { wrapper, client } = mountForm();

        await flushPromises();

        const form = wrapper.findComponent(MSearchForm);

        expect(form.vm.mode).toBe(QueryRequestMode.FEDERATED);
        expect(form.vm.canSubmit).toBe(false);
        expect(wrapper.text()).not.toContain('alle Patienten des eigenen Standorts');

        await form.vm.submit();

        expect(client.requests.some((request) => request.method === 'POST')).toBe(false);
    });

    it('should submit a local query without criteria, which matches all local patients', async () => {
        const { wrapper, client } = mountForm();

        await flushPromises();

        const form = wrapper.findComponent(MSearchForm);

        form.vm.mode = QueryRequestMode.LOCAL;
        await flushPromises();

        expect(form.vm.canSubmit).toBe(true);
        expect(wrapper.text()).toContain('Ohne Suchkriterien umfasst die lokale Abfrage alle Patienten des eigenen Standorts');

        await form.vm.submit();
        await flushPromises();

        const post = client.requests.find((request) => request.method === 'POST');

        expect(post?.body).toEqual({ mode: { code: 'local' } });
        expect(form.emitted('created')).toEqual([[session]]);
    });

    it('should keep requiring criteria when an existing query is changed', async () => {
        const { wrapper } = mountForm({ queryId: 'q-1', queryMode: QueryRequestMode.LOCAL });

        await flushPromises();

        const form = wrapper.findComponent(MSearchForm);

        expect(form.vm.mode).toBe(QueryRequestMode.LOCAL);
        expect(form.vm.canSubmit).toBe(false);
    });
});

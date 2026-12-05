import {
    afterEach,
    describe,
    expect,
    it,
    vi,
} from 'vitest';
import { defineComponent, getCurrentInstance, h } from 'vue';
import { enableAutoUnmount, flushPromises } from '@vue/test-utils';
import { DSimilarityWorkspace, PageMetaKey } from '@dnpm-dip/vue';
import { fakeResponse } from '@dnpm-dip/http-kit/testing';
import SimilarityPage from '../../../src/runtime/pages/similarity/[patientId].vue';
import MSimilarityPatientSummary from '../../../src/runtime/components/core/similarity/MSimilarityPatientSummary.vue';
import MSimilarityOverview from '../../../src/runtime/components/core/similarity/MSimilarityOverview.vue';
import { PermissionName } from '../../../src/runtime/domains';
import { mountModuleComponent as mountModule } from '../../utils';
import { definePageMeta } from '../../utils/nuxt';
import * as nuxt from '../../utils/nuxt';
import config from '../../fixtures/similarity/mtb-config.json';
import view from '../../fixtures/similarity/mtb-index-patient.json';
import explanation from '../../fixtures/similarity/mtb-explanation-result.json';
import result from '../../fixtures/similarity/mtb-search-result.json';

const NuxtLink = defineComponent({
    props: { to: String },
    setup: (props, { slots }) => () => h('a', { href: props.to, role: 'link' }, slots.default?.()),
});
function mountModuleComponent(...args: Parameters<typeof mountModule>) {
    const page = defineComponent({
        setup() {
            getCurrentInstance()!.appContext.app.component('NuxtLink', NuxtLink);

            return () => h(args[0]);
        },
    });

    return mountModule(page, args[1], args[2]);
}

enableAutoUnmount(afterEach);

describe('MTB similarity page', () => {
    it.each([
        [undefined, '/mtb', 'Zur Suche'],
        ['/mtb/query/q', '/mtb/query/q', 'Zur Suche'],
        ['/mtb/query/q/patients', '/mtb/query/q/patients', 'Zur Trefferliste'],
        // eslint-disable-next-line no-script-url
        ['javascript:alert(1)', '/mtb', 'Zur Suche'],
        ['data:text/html,test', '/mtb', 'Zur Suche'],
        ['//outside.test/mtb/query/q', '/mtb', 'Zur Suche'],
        ['/\\outside.test/mtb/query/q', '/mtb', 'Zur Suche'],
        ['\\\\outside.test/mtb/query/q', '/mtb', 'Zur Suche'],
        ['/mtb/query/q/patients/P', '/mtb/query/q/patients/P', 'Zum Patienten'],
        ['/mtb/query/../query/q/patients/P', '/mtb/query/q/patients/P', 'Zum Patienten'],
        ['/mtb/query/../../logout', '/mtb', 'Zur Suche'],
        ['/mtb/query/%2e%2e/%2e%2e/logout', '/mtb', 'Zur Suche'],
        ['https://outside.test/mtb/query/q', '/mtb', 'Zur Suche'],
        ['/rd/query/q', '/mtb', 'Zur Suche'],
    ])('should normalise the return path %s and label its destination', async (from, destination, label) => {
        const route = vi.spyOn(nuxt, 'useRoute').mockReturnValue({ params: { patientId: 'MTB-Q1' }, query: { from } } as never);

        try {
            const { wrapper } = mountModuleComponent(SimilarityPage, {}, { 'GET /mtb/similarity/config': () => fakeResponse(404) });

            await flushPromises();

            const link = wrapper.findAll('[role=link]').find((node) => node.text().includes(label))!;

            expect(link.exists()).toBe(true);
            expect(link.attributes('href')).toBe(destination);
        } finally {
            route.mockRestore();
        }
    });
    it.each([
        ['/mtb/query/q/patients/P', 'Zum Patienten'],
        ['/mtb/query/q/patients', 'Zur Trefferliste'],
        [undefined, 'Zur Suche'],
    ])('should render the workspace back link for %s', async (from, label) => {
        const route = vi.spyOn(nuxt, 'useRoute').mockReturnValue({ params: { patientId: 'MTB-Q1' }, query: { from } } as never);

        try {
            const { wrapper } = mountModuleComponent(SimilarityPage, {}, {
                'GET /mtb/similarity/config': () => config,
                'GET /mtb/similarity/patients/MTB-Q1': () => view,
                'POST /mtb/similarity/searches': () => result,
            });

            await flushPromises();

            const link = wrapper.findAll('[role=link]').find((node) => node.text().includes(label))!;

            expect(link.exists()).toBe(true);
            expect(link.attributes('href')).toBe(from ?? '/mtb');
        } finally {
            route.mockRestore();
        }
    });
    it('renders the actual workspace with patient, row and overview slots', async () => {
        const { wrapper, client } = mountModuleComponent(SimilarityPage, {}, {
            'GET /mtb/similarity/config': () => config,
            'GET /mtb/similarity/patients/MTB-Q1': () => view,
            'POST /mtb/similarity/searches': () => result,
            'POST /mtb/similarity/explanations': () => explanation,
        });

        await flushPromises();

        expect(definePageMeta).toHaveBeenLastCalledWith({
            [PageMetaKey.NAVIGATION_TOP_ID]: 'mtb',
            [PageMetaKey.NAVIGATION_SIDE_ID]: 'mtb-search',
            [PageMetaKey.REQUIRED_LOGGED_IN]: true,
            [PageMetaKey.REQUIRED_PERMISSIONS]: [PermissionName.SIMILARITY_SEARCH],
        });
        expect(wrapper.findAllComponents(MSimilarityPatientSummary)).toHaveLength(result.results.length + 2);
        expect(wrapper.findComponent(MSimilarityOverview).text()).toContain(`Treffer: ${result.overview.hits}`);
        expect(wrapper.text()).toContain(view.patient.mainDiagnosis.display);
        expect(client.requests.map((request) => new URL(request.url).pathname)).toEqual([
            '/mtb/similarity/config',
            '/mtb/similarity/patients/MTB-Q1',
            '/mtb/similarity/searches',
        ]);
        await wrapper.findAll('button').find((button) => button.text() === 'Vergleichen')!.trigger('click');
        await flushPromises();
        expect(client.requests.at(-1)?.url).toContain('/mtb/similarity/explanations');
        expect(wrapper.find('[role="dialog"]').text()).toContain('Indexpatient');
        expect(wrapper.find('[role="dialog"]').findAllComponents(MSimilarityPatientSummary)).toHaveLength(2);
    });

    it.each([403, 404])('shows unavailable for config %s without loading a patient', async (status) => {
        const { wrapper, client } = mountModuleComponent(SimilarityPage, {}, { 'GET /mtb/similarity/config': () => fakeResponse(status) });

        await flushPromises();

        expect(wrapper.text()).toContain('Die Suche nach ähnlichen Patienten ist an diesem Standort nicht freigeschaltet.');
        expect(client.requests).toHaveLength(1);
    });

    it('should show a retryable workspace after a server error', async () => {
        let attempts = 0;
        const { wrapper, client } = mountModuleComponent(SimilarityPage, {}, {
            'GET /mtb/similarity/config': () => (++attempts <= 2 ? fakeResponse(500) : config),
            'GET /mtb/similarity/patients/MTB-Q1': () => view,
            'POST /mtb/similarity/searches': () => result,
        });

        await flushPromises();
        expect(wrapper.findComponent(DSimilarityWorkspace).exists()).toBe(true);
        expect(wrapper.text()).toContain('Die Suche nach ähnlichen Patienten ist gerade nicht erreichbar.');
        expect(wrapper.findAll('button').some((button) => button.text() === 'Erneut versuchen')).toBe(true);
        expect(client.requests).toHaveLength(2);
        await wrapper.findAll('button').find((button) => button.text() === 'Erneut versuchen')!.trigger('click');
        await flushPromises();
        expect(wrapper.text()).not.toContain('gerade nicht erreichbar');
        expect(client.requests.filter((request) => request.url.endsWith('/similarity/config'))).toHaveLength(3);
        expect(client.requests).toHaveLength(5);
    });

    it('should preserve the main landmark and announce only the loading text', async () => {
        const { wrapper, client } = mountModuleComponent(SimilarityPage, {}, { 'GET /mtb/similarity/config': () => fakeResponse(403) });
        const status = wrapper.get('[role="status"]');

        expect(status.text()).toContain('Ähnliche Patienten werden gesucht …');
        expect(wrapper.get('main h1').text()).toBe('Ähnliche Patienten');
        expect(status.find('h1').exists()).toBe(false);
        expect(wrapper.findAll('main')).toHaveLength(1);
        await flushPromises();

        expect(wrapper.findAll('[role="status"]')).toHaveLength(0);
        expect(wrapper.get('main').attributes('role')).toBeUndefined();
        expect(wrapper.get('main h1').text()).toBe('Ähnliche Patienten');
        expect(status.find('h1').exists()).toBe(false);
        expect(wrapper.findComponent(DSimilarityWorkspace).exists()).toBe(false);
        expect(client.requests).toHaveLength(1);
    });
});

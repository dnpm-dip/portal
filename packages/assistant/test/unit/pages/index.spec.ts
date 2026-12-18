import type * as AuthupKit from '@authup/client-web-kit';
import { mountComponent } from '@dnpm-dip/vue/testing';
import type { VueWrapper } from '@vue/test-utils';
import {
    afterEach,
    describe,
    expect,
    it,
    vi,
} from 'vitest';
import AssistantPage from '../../../src/runtime/pages/index.vue';

const granted = vi.hoisted(() => new Set<string>());

vi.mock('nuxt/app', async () => {
    const vue = await import('vue');

    return {
        createError: (input: { statusMessage: string }) => new Error(input.statusMessage),
        defineNuxtComponent: vue.defineComponent,
        definePageMeta: () => undefined,
        useRuntimeConfig: () => ({ public: { assistantEnabled: true } }),
    };
});

vi.mock('@authup/client-web-kit', async (importOriginal) => {
    const actual = await importOriginal<typeof AuthupKit>();
    const vue = await import('vue');

    return {
        ...actual,
        usePermissionCheck: (ctx: { name: string }) => vue.ref(granted.has(ctx.name)),
    };
});

const mounted: VueWrapper[] = [];

function mountPage(permissions: string[]) {
    granted.clear();
    permissions.forEach((permission) => granted.add(permission));

    const { wrapper } = mountComponent(AssistantPage);

    mounted.push(wrapper);

    return wrapper;
}

function useCaseButtons(wrapper: VueWrapper) {
    return wrapper.findAll('[aria-label="Anwendungsfall"] button').map((button) => button.text());
}

describe('assistant page', () => {
    afterEach(() => {
        mounted.splice(0).forEach((wrapper) => wrapper.unmount());
    });

    it('offers a use case only with both query-submit and result-summary-read permission', () => {
        const wrapper = mountPage(['mtb_query_submit', 'mtb_result_summary_read', 'rd_query_submit']);

        expect(useCaseButtons(wrapper)).toEqual(['MTB']);
    });

    it('offers no use case to a user who may submit queries but not read results', () => {
        const wrapper = mountPage(['mtb_query_submit', 'rd_query_submit']);

        expect(useCaseButtons(wrapper)).toEqual([]);
        expect(wrapper.text()).toContain('Für keinen Datenbereich sind die Berechtigungen zum Erstellen von Abfragen und zum Lesen der Ergebnisse vorhanden.');
    });
});

import type * as AuthupKit from '@authup/client-web-kit';
import { mountComponent } from '@dnpm-dip/vue/testing';
import { flushPromises } from '@vue/test-utils';
import type { VueWrapper } from '@vue/test-utils';
import {
    afterEach,
    describe,
    expect,
    it,
    vi,
} from 'vitest';
import AssistantMessageList from '../../../src/runtime/components/AssistantMessageList.vue';
import AssistantPage from '../../../src/runtime/pages/index.vue';
import { eventsResponse } from '../../utils/stream';

const granted = vi.hoisted(() => new Set<string>());
const publicConfig = vi.hoisted(() => ({ assistantEnabled: true, assistantCareMode: false }));

vi.mock('nuxt/app', async () => {
    const vue = await import('vue');

    return {
        createError: (input: { statusMessage: string }) => new Error(input.statusMessage),
        defineNuxtComponent: vue.defineComponent,
        definePageMeta: () => undefined,
        useRuntimeConfig: () => ({ public: publicConfig }),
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
const EXAMPLE = 'Wie viele Patienten mit Lungenkarzinom (C34) haben eine KRAS-Mutation?';

function mountPage(permissions: string[]) {
    granted.clear();
    permissions.forEach((permission) => granted.add(permission));

    const { wrapper } = mountComponent(AssistantPage);

    mounted.push(wrapper);

    return wrapper;
}

function modeButtons(wrapper: VueWrapper) {
    return wrapper.findAll('[aria-label="Zweck"] button').map((button) => button.text());
}

const CARE_PERMISSIONS = ['mtb_query_submit', 'mtb_result_summary_read', 'mtb_patient_record_read', 'mtb_patient_directory_read'];

function useCaseButtons(wrapper: VueWrapper) {
    return wrapper.findAll('[aria-label="Anwendungsfall"] button').map((button) => button.text());
}

describe('assistant page', () => {
    afterEach(() => {
        mounted.splice(0).forEach((wrapper) => wrapper.unmount());
        vi.unstubAllGlobals();
        publicConfig.assistantCareMode = false;
    });

    it('offers the care mode only when the site enables it and the user may read records and the directory', () => {
        expect(modeButtons(mountPage(CARE_PERMISSIONS))).toEqual([]);

        publicConfig.assistantCareMode = true;

        expect(modeButtons(mountPage(CARE_PERMISSIONS.slice(0, 3)))).toEqual([]);
        expect(modeButtons(mountPage(CARE_PERMISSIONS))).toEqual(['Forschung', 'Versorgung']);
    });

    it('sends care-mode questions with mode care and shows the care notice', async () => {
        publicConfig.assistantCareMode = true;

        const fetchMock = vi.fn().mockResolvedValue(eventsResponse([]));

        vi.stubGlobal('fetch', fetchMock);

        const wrapper = mountPage(CARE_PERMISSIONS);
        const care = wrapper.findAll('[aria-label="Zweck"] button').find((button) => button.text() === 'Versorgung');

        await care?.trigger('click');

        expect(care?.attributes('aria-pressed')).toBe('true');
        expect(wrapper.text()).toContain('Zweck: Versorgung · protokolliert');

        wrapper.findComponent(AssistantMessageList).vm.$emit('ask', 'Fasse 2DZWYQ zusammen.');
        await flushPromises();

        expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toMatchObject({ useCase: 'mtb', mode: 'care' });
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

    it('sends an example question for an offered use case', async () => {
        const fetchMock = vi.fn().mockResolvedValue(eventsResponse([]));

        vi.stubGlobal('fetch', fetchMock);

        const wrapper = mountPage(['mtb_query_submit', 'mtb_result_summary_read']);
        const example = wrapper.findAll('button').find((button) => button.text() === EXAMPLE);

        await example?.trigger('click');
        await flushPromises();

        expect(fetchMock).toHaveBeenCalledOnce();
        expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({
            useCase: 'mtb',
            mode: 'research',
            message: EXAMPLE,
        });
    });

    it('offers and sends no example question to a user who may not read results', async () => {
        const fetchMock = vi.fn().mockResolvedValue(eventsResponse([]));

        vi.stubGlobal('fetch', fetchMock);

        const wrapper = mountPage(['mtb_query_submit']);

        expect(wrapper.text()).not.toContain(EXAMPLE);

        wrapper.findComponent(AssistantMessageList).vm.$emit('ask', EXAMPLE);
        await flushPromises();

        expect(fetchMock).not.toHaveBeenCalled();
    });
});

import { ToastManager, provideToastManager } from '@vuecs/overlays';
import { VCAlert } from '@vuecs/elements';
import { isClientError } from 'hapic';
import { defineComponent, h } from 'vue';
import { describe, expect, it } from 'vitest';
import type { FakeHandler } from '@dnpm-dip/http-kit/testing';
import { createFakeClient, fakeResponse } from '@dnpm-dip/http-kit/testing';
import {
    DAPIClientError,
    HTTP_CLIENT_NETWORK_MESSAGE,
    HTTP_CLIENT_REDIRECT_MESSAGE,
    useToast,
} from '../../../../src';
import { mountComponent } from '../../../../src/testing';

// A browser hides a manual redirect behind status 0, which the Response constructor refuses.
function opaqueRedirectResponse() : Response {
    return Object.defineProperties(new Response(null), {
        status: { value: 0 },
        ok: { value: false },
        type: { value: 'opaqueredirect' },
    });
}

async function createError(handler: FakeHandler) : Promise<Error> {
    const client = createFakeClient({ handlers: { 'GET /mtb/sites': handler } });

    try {
        await client.site.getItems('mtb');
    } catch (e) {
        return e as Error;
    }

    throw new Error('expected the request to reject');
}

function renderAlertTexts(error: Error) : string[] {
    const { wrapper } = mountComponent(DAPIClientError, { error }, {});

    return wrapper.findAllComponents(VCAlert).map((alert) => alert.text());
}

function showToast(error: Error) {
    const manager = new ToastManager();

    const Host = defineComponent({
        setup() {
            useToast().showError(error);

            return () => h('div');
        },
    });

    mountComponent(Host, {}, {}, { onApp: (app) => provideToastManager(manager, app) });

    return manager.entries.value.map((entry) => ({ description: entry.description, color: entry.color }));
}

describe('client error messages', () => {
    it.each<[string, FakeHandler, string]>([
        ['a redirect', () => fakeResponse(302), HTTP_CLIENT_REDIRECT_MESSAGE],
        ['a redirect hidden by the browser', () => opaqueRedirectResponse(), HTTP_CLIENT_REDIRECT_MESSAGE],
        ['an unreachable server', () => {
            throw new TypeError('Failed to fetch'); 
        }, HTTP_CLIENT_NETWORK_MESSAGE],
    ])('should explain %s in the alert and the toast', async (_name, handler, message) => {
        const error = await createError(handler);

        expect(isClientError(error)).toBe(true);
        expect(renderAlertTexts(error)).toEqual([message]);
        expect(showToast(error)).toEqual([{ description: message, color: 'error' }]);
    });

    it('should show the backend issues instead of a generic message', async () => {
        const error = await createError(() => fakeResponse(400, { issues: [{ severity: 'error', details: 'Ungültiger Filter' }] }));

        expect(renderAlertTexts(error)).toEqual(['Ungültiger Filter']);
        expect(showToast(error)).toEqual([{ description: 'Ungültiger Filter', color: 'error' }]);
    });
});

import { ToastManager, provideToastManager } from '@vuecs/overlays';
import { VCAlert } from '@vuecs/elements';
import { isClientErrorDueTimeout } from 'hapic';
import { defineComponent, h } from 'vue';
import { describe, expect, it } from 'vitest';
import { createFakeClient } from '@dnpm-dip/http-kit/testing';
import {
    DAPIClientError,
    HTTP_CLIENT_TIMEOUT_MESSAGE,
    useToast,
} from '../../../../src';
import { mountComponent } from '../../../../src/testing';

async function createTimeoutError() : Promise<Error> {
    const client = createFakeClient({
        timeout: 5,
        handlers: { 'GET /mtb/sites': () => new Promise(() => {}) },
    });

    try {
        await client.site.getItems('mtb');
    } catch (e) {
        return e as Error;
    }

    throw new Error('expected the request to reject');
}

describe('client timeout errors', () => {
    it('should reject a request exceeding the client timeout with a timeout error', async () => {
        const error = await createTimeoutError();

        expect(isClientErrorDueTimeout(error)).toBe(true);
    });

    it('should render the timeout message instead of the raw error message', async () => {
        const error = await createTimeoutError();

        const { wrapper } = mountComponent(DAPIClientError, { error }, {});

        const alerts = wrapper.findAllComponents(VCAlert);

        expect(alerts).toHaveLength(1);
        expect(alerts[0]?.text()).toBe(HTTP_CLIENT_TIMEOUT_MESSAGE);
        expect(alerts[0]?.props('color')).toBe('error');
    });

    it('should show the timeout message as error toast', async () => {
        const error = await createTimeoutError();
        const manager = new ToastManager();

        const Host = defineComponent({
            setup() {
                useToast().showError(error);

                return () => h('div');
            },
        });

        mountComponent(Host, {}, {}, { onApp: (app) => provideToastManager(manager, app) });

        expect(manager.entries.value).toHaveLength(1);
        expect(manager.entries.value[0]).toMatchObject({
            description: HTTP_CLIENT_TIMEOUT_MESSAGE,
            color: 'error',
        });
    });
});

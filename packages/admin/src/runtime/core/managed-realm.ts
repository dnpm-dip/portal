/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { HTTPClientSymbol, injectHTTPClient, injectStore } from '@authup/client-web-kit';
import { provide } from 'vue';

/**
 * Create records in the managed realm, for the form below the calling
 * component. Authup's client form always sends the session's own realm and the
 * identity provider form sends none, which the server reads as the own realm.
 */
export function provideManagedRealmCreate(type: 'client' | 'identityProvider') {
    const client = injectHTTPClient();
    const store = injectStore();
    const api = client[type];

    const create = (data: Record<string, unknown>, ...rest: unknown[]) => Reflect.apply(api.create, api, [
        { ...data, realmId: store.realmManagementId ?? data.realmId },
        ...rest,
    ]);

    // Authup's provideHTTPClient keeps the client that is already provided
    provide(HTTPClientSymbol, Object.create(client, { [type]: { value: Object.create(api, { create: { value: create } }) } }));
}

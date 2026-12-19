/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { injectStore } from '@authup/client-web-kit';
import { navigateTo, useRoute } from '#imports';

type StoreRealm = Parameters<ReturnType<typeof injectStore>['setRealmManagement']>[0];

/**
 * Switch the managed realm. A record page keeps the record it loaded, which
 * belongs to the previous realm, so it gives way to its section's list.
 */
export function useManagedRealmSwitch() {
    const store = injectStore();
    const route = useRoute();

    return async (realm: StoreRealm) => {
        store.setRealmManagement(realm);

        const [, section] = route.path.match(/^(\/admin\/[^/]+)\/(?!add\/?$)[^/]+/) ?? [];

        if (section) {
            await navigateTo(section);
        }
    };
}

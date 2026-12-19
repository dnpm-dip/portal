/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { injectStore } from '@authup/client-web-kit';
import { injectNavigation } from './di';

/**
 * Watch sources for the navigation resolvers: they read the session only
 * after an `await`, so nothing is tracked implicitly.
 */
export function useNavigationWatch() {
    const store = injectStore();

    return [
        () => store.status,
        () => store.userId,
        () => store.permissionRevision,
    ];
}

/**
 * The top navigation, rendered by the header on wide screens and by the
 * navigation drawer on small ones.
 */
export function useTopNavigation() {
    const navigation = injectNavigation();

    return {
        items: () => navigation.getTopItems(),
        watch: useNavigationWatch(),
    };
}

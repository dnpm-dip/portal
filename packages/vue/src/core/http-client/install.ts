/*
 * Copyright (c) 2024.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { App } from 'vue';
import { HTTPClient as Client } from '@dnpm-dip/http-kit';
import { setupBaseHTTPClient } from './setup';
import { isHTTPIClientInjected, provideHTTPClient } from './di';
import type { BaseHTTPClientInstallOptions } from './types';

export function installHTTPClient(app: App, options: BaseHTTPClientInstallOptions) {
    if (isHTTPIClientInjected(app)) {
        return;
    }

    const client = options.client || new Client({
        baseURL: options.baseURL,
        timeout: options.timeout,
    });

    setupBaseHTTPClient(app, client);

    provideHTTPClient(client, app);
}

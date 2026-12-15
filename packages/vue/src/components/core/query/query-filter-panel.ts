/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { InjectionKey } from 'vue';

/**
 * Registers a listener for the reset of the enclosing filter container;
 * returns its disposer.
 */
export const QueryFilterResetSymbol = Symbol.for('QueryFilterReset') as InjectionKey<
    (listener: () => void) => () => void
>;

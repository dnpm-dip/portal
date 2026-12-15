/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { createRouteFilterStore } from '@vuecs/filters/router';
import { serializeTableSort, useTableSortState } from '@vuecs/table';
import type { TableSort } from '@vuecs/table';
import { watch } from 'vue';
import { useRouter } from 'vue-router';
import type { QuerySortURLKey } from '../constants';

const withoutTrailingSlash = (path: string) => path.replace(/\/$/, '');

export function useRouteTableSort(
    key: QuerySortURLKey,
    allowed: readonly string[],
    onChange: () => void,
): TableSort['state'] {
    const router = useRouter();
    const path = withoutTrailingSlash(router.currentRoute.value.path);

    const { state } = useTableSortState(createRouteFilterStore(router), {
        key,
        allowed,
        fallback: [],
        multiple: true,
    });

    watch(() => serializeTableSort(state.value), () => {
        // The route changes before the page it leaves is unmounted.
        if (withoutTrailingSlash(router.currentRoute.value.path) !== path) {
            return;
        }

        onChange();
    });

    return state;
}

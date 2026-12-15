<!--
  - Copyright (c) 2024.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->

<script lang="ts">
import {
    defineComponent,
    onMounted,
    onUnmounted,
    ref,
} from 'vue';
import { VCTableSortIndicators, withSortableColumns } from '@vuecs/table';
import type { SortDescriptor, TableColumn } from '@vuecs/table';
import { 
    DCodingText, 
    QueryEventBusEventName, 
    injectQueryEventBus, 
    useQueryFilterStore, 
} from '@dnpm-dip/vue';
import type { ResourceCollectionLoadMeta } from '@dnpm-dip/http-kit';
import type { PaginationMeta } from '@vuecs/pagination';
import { useRouteTableSort } from '../../../composables/route-table-sort';
import { QuerySortURLKey } from '../../../constants';
import { injectHTTPClient } from '../../../core/http-client';
import type { QueryGeneAlterationInfo } from '../../../domains';
import MGeneAlterationText from '../MGeneAlterationText.vue';

export default defineComponent({
    components: {
        MGeneAlterationText,
        DCodingText,
        VCTableSortIndicators,
    },
    props: {
        queryId: {
            type: String,
            required: true,
        },
    },
    setup(props) {
        const api = injectHTTPClient();
        const queryEventBus = injectQueryEventBus();
        const queryFilterStore = useQueryFilterStore();

        const items = ref<QueryGeneAlterationInfo[]>([]);
        const busy = ref(false);
        const total = ref(0);
        const offset = ref(0);
        const limit = ref(50);

        const sortableKeys = [
            'tumorEntity',
            'gene',
            'count',
            'supporting',
        ];

        const fields : TableColumn[] = withSortableColumns([
            {
                key: 'tumorEntity',
                label: 'Entität',
                headerClass: 'text-left',
                cellClass: 'text-left',
            },
            {
                key: 'gene',
                label: 'Gen',
                headerClass: 'text-left',
                cellClass: 'text-left',
            },
            {
                key: 'alteration',
                label: 'Variante',
                headerClass: 'text-left',
                cellClass: 'text-left',
            },
            {
                key: 'count',
                label: 'Anzahl',
                headerClass: 'text-center',
                cellClass: 'text-center align-middle',
            },
            {
                key: 'supporting',
                label: 'Stützend?',
                headerClass: 'text-center',
                cellClass: 'text-center align-middle',
            },
        ], sortableKeys);

        let revision = 0;

        const refresh = async (): Promise<void> => {
            revision += 1;

            const current = revision;

            busy.value = true;

            try {
                const sort: Record<string, 'asc' | 'desc'> = {};

                sortBy.value.forEach((s: SortDescriptor) => {
                    if (s.direction) {
                        switch (s.key) {
                            case 'tumorEntity': {
                                sort['tumorEntity.code'] = s.direction;

                                break;
                            }
                            case 'gene': {
                                sort['alteration.gene.code'] = s.direction;

                                break;
                            }
                            default: {
                                sort[s.key] = s.direction;

                                break;
                            }
                        }
                    }
                });

                const meta: ResourceCollectionLoadMeta = {
                    limit: limit.value,
                    offset: offset.value,
                    filters: queryFilterStore.buildURLRecord(),
                    sort: Object.keys(sort).length > 0 ? sort : undefined,
                };

                const response = await api.query.getGeneAlterationInfos(props.queryId, meta);

                if (current !== revision) {
                    return;
                }

                total.value = response.size ?? response.entries.length;
                limit.value = response.limit ?? limit.value;
                offset.value = response.offset ?? offset.value;
                items.value = response.entries;
            } finally {
                if (current === revision) {
                    busy.value = false;
                }
            }
        };

        const sortBy = useRouteTableSort(
            QuerySortURLKey.GENE_ALTERATIONS,
            sortableKeys,
            () => void refresh(),
        );

        const load = (meta: PaginationMeta) => {
            offset.value = meta.offset;
            limit.value = meta.limit;
            void refresh();
        };

        onMounted(() => {
            void refresh();
        });

        const removeSessionHandler = queryEventBus.on(
            QueryEventBusEventName.SESSION_UPDATED,
            () => {
                offset.value = 0;
                void refresh();
            },
        );
        const removeFiltersHandler = queryEventBus.on(
            QueryEventBusEventName.FILTERS_COMMITED,
            () => {
                offset.value = 0;
                void refresh();
            },
        );

        onUnmounted(() => {
            removeSessionHandler();
            removeFiltersHandler();
        });

        return {
            items,
            busy,
            total,
            offset,
            limit,
            sortBy,
            fields,
            load,
        };
    },
});
</script>
<template>
    <table
        v-if="busy && total === 0"
        class="w-full"
    >
        <thead>
            <tr>
                <th
                    v-for="c in 5"
                    :key="c"
                >
                    <VCPlaceholder
                        width="80%"
                        animation="wave"
                    />
                </th>
            </tr>
        </thead>
        <tbody>
            <tr
                v-for="r in 5"
                :key="r"
            >
                <td
                    v-for="c in 5"
                    :key="c"
                >
                    <VCPlaceholder
                        width="100%"
                        animation="wave"
                    />
                </td>
            </tr>
        </tbody>
    </table>
    <div v-show="!busy || total > 0">
        <VCPagination
            :busy="busy"
            :total="total"
            :limit="limit"
            :offset="offset"
            @load="load"
        />

        <VCTableSortIndicators
            v-model:sort="sortBy"
            :columns="fields"
            class="my-2"
            label="Sortierung:"
            empty-content="Noch keine Spalten sortiert"
            add-label="+ Spalte hinzufügen"
            clear-label="Alle entfernen"
            remove-aria-label="Sortierung entfernen"
        />

        <VCTable
            v-model:sort="sortBy"
            :data="items"
            :columns="fields"
            :busy="busy"
            multi-sort
        >
            <template #cell-tumorEntity="{ row }: { row: any }">
                <DCodingText :entity="row.tumorEntity" />
            </template>
            <template #cell-gene="{ row }: { row: any }">
                <DCodingText :entity="row.alteration.gene" />
            </template>
            <template #cell-alteration="{ row }: { row: any }">
                <MGeneAlterationText :entity="row.alteration" />
            </template>
            <template #cell-supporting="{ row }: { row: any }">
                <VCIcon
                    :name="row.supporting ? 'fa6-solid:check' : 'fa6-solid:xmark'"
                    :class="row.supporting ? 'text-success-600' : 'text-error-600'"
                />
                <span
                    v-if="row.supporting"
                    class="ms-1"
                >({{ row.supportingCount }})</span>
            </template>
            <VCTableEmpty />
        </VCTable>

        <VCPagination
            :busy="busy"
            :total="total"
            :limit="limit"
            :offset="offset"
            @load="load"
        />
    </div>
</template>
<style scoped>
.column {
    word-break: break-all;
}
</style>

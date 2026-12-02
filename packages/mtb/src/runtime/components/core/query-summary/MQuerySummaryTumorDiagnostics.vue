<!--
  - Copyright (c) 2024.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->

<script lang="ts">
import { wrapFnWithBusyState } from '@authup/client-web-kit';
import type { Coding } from '@dnpm-dip/http-kit';
import {
    DKVChartTableSwitch,
    DQuerySummaryNested,
    QueryEventBusEventName,
    injectQueryEventBus,
    useQueryFilterStore,
} from '@dnpm-dip/vue';
import { VCButton } from '@vuecs/button';
import { VCAlert } from '@vuecs/elements';
import { VCIcon } from '@vuecs/icon';
import { VCPlaceholder } from '@vuecs/placeholder';
import { defineComponent, onUnmounted, ref } from 'vue';
import { QueryFilterURLKey } from '../../../constants';
import { injectHTTPClient } from '../../../core/http-client';
import type { QuerySummaryTumorDiagnostics } from '../../../domains';

export default defineComponent({
    components: {
        DQuerySummaryNested,
        DKVChartTableSwitch,
        VCAlert,
        VCButton,
        VCIcon,
        VCPlaceholder,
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

        const busy = ref(false);
        const data = ref<null | QuerySummaryTumorDiagnostics>(null);
        const error = ref<Error | null>(null);
        const load = wrapFnWithBusyState(busy, async () => {
            try {
                error.value = null;
                data.value = await api.query.getTumorDiagnostics(props.queryId, queryFilterStore.buildURLRecord());
            } catch (e) {
                error.value = Error.isError(e) ? e : new Error('Failed to load tumor diagnostics');
                data.value = null;
            }
        });

        Promise.resolve()
            .then(() => load());

        const removeSessionHandler = queryEventBus.on(QueryEventBusEventName.SESSION_UPDATED, () => load());
        const removeFiltersHandler = queryEventBus.on(QueryEventBusEventName.FILTERS_COMMITED, () => load());

        onUnmounted(() => {
            removeSessionHandler();
            removeFiltersHandler();
        });

        const tumorEntitiesVNode = ref<null | typeof DQuerySummaryNested>(null);

        const handleClick = (keys: Coding[]) => {
            const [coding] = keys;

            if (typeof coding === 'undefined') {
                return;
            }

            let hasChanged : boolean;

            if (queryFilterStore.hasItem(QueryFilterURLKey.DIAGNOSIS_CODE, coding)) {
                hasChanged = false;
                queryFilterStore.setItems(QueryFilterURLKey.DIAGNOSIS_CODE, []);
            } else {
                hasChanged = true;
                queryFilterStore.setItems(QueryFilterURLKey.DIAGNOSIS_CODE, [coding]);
            }

            queryFilterStore.setActive('diagnosis');
            queryFilterStore.commit();

            if (!hasChanged) {
                if (tumorEntitiesVNode.value) {
                    tumorEntitiesVNode.value.reset();
                }
            }
        };

        return {
            busy,
            data,
            error,
            load,
            handleClick,
        };
    },
});
</script>
<template>
    <template v-if="data">
        <div>
            <div>
                <h5>Gesamtverteilung</h5>

                <div class="flex flex-col gap-2">
                    <div class="entity-card text-center mb-3">
                        <h6 class="section-label">
                            Verteilung nach ICD-10 GM (N = {{ data.overallDistributions.tumorEntities.total }})
                        </h6>
                        <DQuerySummaryNested
                            ref="tumorEntitiesVNode"
                            :label="'Kategorie'"
                            :placeholder="'Kategorie auswählen'"
                            :data="data.overallDistributions.tumorEntities.elements"
                            :total="data.overallDistributions.tumorEntities.total"
                            :key-verbose="true"
                        >
                            <template #default="{items, id}">
                                <DKVChartTableSwitch
                                    :coding-verbose-label="true"
                                    :data="items"
                                    :clickable="true"
                                    :x-axis-label="'Anzahl [n]'"
                                    :y-axis-label="'Tumorentität [ICD-10 GM] (Anteil [%])'"
                                    :columns="(level: number) => level === 0 && !id ? [
                                        {key: 'key', label: 'Tumorentität [ICD-10 GM]'},
                                        {key: 'value', label: 'Anzahl [n]'},
                                        {key: 'percent', label: 'Anteil [%]'},
                                    ] : [
                                        {key: 'key', label: 'Tumorentität [ICD-10 GM]'},
                                        {key: 'value', label: 'Anzahl [n]'},
                                        {key: 'percent', label: 'Anteil [%]'},
                                    ]"
                                    @clicked="handleClick"
                                />
                            </template>
                        </DQuerySummaryNested>
                    </div>

                    <div class="entity-card text-center mb-3">
                        <h6 class="section-label">
                            Verteilung nach ICD-O-3-M (N = {{ data.overallDistributions.tumorMorphologies.total }})
                        </h6>
                        <DQuerySummaryNested
                            :label="'Kategorie'"
                            :placeholder="'Kategorie auswählen'"
                            :data="data.overallDistributions.tumorMorphologies.elements"
                            :total="data.overallDistributions.tumorMorphologies.total"
                            :key-verbose="true"
                        >
                            <template #default="{items, id}">
                                <DKVChartTableSwitch
                                    :coding-verbose-label="true"
                                    :data="items"
                                    :x-axis-label="'Anzahl [n]'"
                                    :y-axis-label="'Tumormorphologie [ICD-O-3-M] (Anteil [%])'"
                                    :columns="(level: number) => level === 0 && !id ? [
                                        {key: 'key', label: 'Tumormorphologie [ICD-O-3-M]'},
                                        {key: 'value', label: 'Anzahl [n]'},
                                        {key: 'percent', label: 'Anteil [%]'},
                                    ] : [
                                        {key: 'key', label: 'Tumormorphologie [ICD-O-3-M]'},
                                        {key: 'value', label: 'Anzahl [n]'},
                                        {key: 'percent', label: 'Anteil [%]'},
                                    ]"
                                />
                            </template>
                        </DQuerySummaryNested>
                    </div>
                </div>
            </div>
        </div>
    </template>
    <template v-else-if="busy">
        <div>
            <h5>Gesamtverteilung</h5>
            <div class="flex flex-col gap-2">
                <div class="entity-card text-center mb-3">
                    <h6 class="section-label">
                        Verteilung nach ICD-10 GM
                    </h6>
                    <VCPlaceholder
                        v-for="i in 5"
                        :key="i"
                        :width="40 + i * 10 + '%'"
                        animation="wave"
                        class="mb-2"
                    />
                </div>
                <div class="entity-card text-center mb-3">
                    <h6 class="section-label">
                        Verteilung nach ICD-O-3-M
                    </h6>
                    <VCPlaceholder
                        v-for="i in 5"
                        :key="i"
                        :width="40 + i * 10 + '%'"
                        animation="wave"
                        class="mb-2"
                    />
                </div>
            </div>
        </div>
    </template>
    <template v-else-if="error">
        <VCAlert
            color="error"
            variant="soft"
            size="sm"
            align="center"
        >
            Daten konnten nicht geladen werden.
            <template #actions>
                <VCButton
                    type="button"
                    color="neutral"
                    variant="soft"
                    size="sm"
                    :disabled="busy"
                    @click="load()"
                >
                    <VCIcon name="fa6-solid:arrows-rotate" />
                    Erneut versuchen
                </VCButton>
            </template>
        </VCAlert>
    </template>
</template>

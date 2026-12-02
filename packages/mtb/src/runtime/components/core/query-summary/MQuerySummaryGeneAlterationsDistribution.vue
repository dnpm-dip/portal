<!--
  - Copyright (c) 2024.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->

<script lang="ts">
import { wrapFnWithBusyState } from '@authup/client-web-kit';
import {
    DKVChartTableSwitch,
    DQuerySummaryGrouped,
    QueryEventBusEventName,
    injectQueryEventBus,
    useQueryFilterStore,
} from '@dnpm-dip/vue';
import { VCButton } from '@vuecs/button';
import { VCAlert } from '@vuecs/elements';
import { VCIcon } from '@vuecs/icon';
import { VCPlaceholder } from '@vuecs/placeholder';
import { defineComponent, onUnmounted, ref } from 'vue';
import { injectHTTPClient } from '../../../core/http-client';
import type { QuerySummaryGeneAlterationDistribution } from '../../../domains';

export default defineComponent({
    components: {
        DQuerySummaryGrouped,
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
        const data = ref<null | QuerySummaryGeneAlterationDistribution[]>(null);
        const error = ref<Error | null>(null);
        const load = wrapFnWithBusyState(busy, async () => {
            try {
                error.value = null;

                const response = await api.query.getGeneAlterationDistributions(props.queryId, queryFilterStore.buildURLRecord());

                data.value = response.entries;
            } catch (e) {
                error.value = Error.isError(e) ? e : new Error('Failed to load gene alteration distributions');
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

        return {
            busy,
            data,
            error,
            load,
        };
    },
});
</script>
<template>
    <template v-if="data">
        <div>
            <h5 class="section-label">
                TOP 20 der alterierten Gene (SNV/ CNV/ Fusion)
            </h5>
            <DQuerySummaryGrouped
                :items="data"
                :label="'Alteration'"
                :placeholder="'Alterationsart auswählen'"
            >
                <template #default="{ item }">
                    <p class="text-start mb-2">
                        N (alterierte Gene) = {{ item.value.elements.length }}
                    </p>
                    <DKVChartTableSwitch
                        :type="'bar'"
                        :data="item.value.elements.slice(0, 20)"
                        :key-label="'alteriertes Gen'"
                        :value-label="'Anzahl [n]'"
                        :percent-label="'Anteil [%]'"
                        :x-axis-label="'Anzahl [n]'"
                        :y-axis-label="'alteriertes Gen (Anteil [%])'"
                    />
                </template>
            </DQuerySummaryGrouped>
        </div>
    </template>
    <template v-else-if="busy">
        <div>
            <h5 class="section-label">
                TOP 20 der alterierten Gene (SNV/ CNV/ Fusion)
            </h5>
            <div class="entity-card text-center mb-3">
                <VCPlaceholder
                    v-for="i in 5"
                    :key="i"
                    :width="40 + i * 10 + '%'"
                    animation="wave"
                    class="mb-2"
                />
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

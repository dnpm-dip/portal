<!--
  - Copyright (c) 2024.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->

<script lang="ts">
import {
    DChartLineKM,
    type KMSurvivalReport,
    QueryEventBusEventName,
    injectQueryEventBus,
    useQueryFilterStore,
} from '@dnpm-dip/vue';
import { VCPlaceholder } from '@vuecs/placeholder';
import {
    defineComponent,
    onUnmounted,
    ref,
    toRef,
    watch,
} from 'vue';
import { injectHTTPClient } from '../../core/http-client';

export default defineComponent({
    components: { DChartLineKM, VCPlaceholder },
    props: {
        queryId: {
            type: String,
            required: true,
        },
        type: {
            type: String,
            required: true,
        },
        grouping: {
            type: String,
            required: true,
        },
    },
    setup(props) {
        const httpClient = injectHTTPClient();
        const queryEventBus = injectQueryEventBus();
        const queryFilterStore = useQueryFilterStore();

        const type = toRef(props, 'type');
        const grouping = toRef(props, 'grouping');

        const busy = ref(false);
        const data = ref<KMSurvivalReport | null>(null);

        let pending = false;
        const resolve = async () => {
            if (busy.value) {
                pending = true;

                return;
            }

            busy.value = true;

            try {
                do {
                    pending = false;
                    data.value = await httpClient.query.getKaplanMeierStatistics(
                        props.queryId,
                        type.value,
                        grouping.value,
                        queryFilterStore.buildURLRecord(),
                    );
                } while (pending);
            } finally {
                busy.value = false;
            }
        };

        Promise.resolve()
            .then(resolve);

        watch(type, (val, oldValue) => {
            if (val !== oldValue) {
                resolve();
            }
        });

        watch(grouping, (val, oldValue) => {
            if (val !== oldValue) {
                resolve();
            }
        });

        const removeSessionHandler = queryEventBus.on(QueryEventBusEventName.SESSION_UPDATED, () => resolve());
        const removeFiltersHandler = queryEventBus.on(QueryEventBusEventName.FILTERS_COMMITED, () => resolve());

        onUnmounted(() => {
            removeSessionHandler();
            removeFiltersHandler();
        });

        return {
            data,
            busy,
        };
    },
});
</script>
<template>
    <div class="entity-card text-center mb-3 w-full">
        <template v-if="busy || !data">
            <VCPlaceholder
                v-for="i in 6"
                :key="i"
                :width="30 + i * 10 + '%'"
                animation="wave"
                class="mb-2"
            />
        </template>
        <template v-else>
            <h6 class="section-label">
                {{ data.survivalType.display }} (Gruppierung: {{ data.grouping.display }})
            </h6>
            <DChartLineKM :report="data" />
        </template>
    </div>
</template>

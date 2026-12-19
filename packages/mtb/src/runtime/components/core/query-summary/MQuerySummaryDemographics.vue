<!--
  - Copyright (c) 2024.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->

<script lang="ts">
import type { QuerySummaryDemographics } from '@dnpm-dip/http-kit';
import {
    DQuerySummaryDemographics,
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

export default defineComponent({
    components: {
        DQuerySummaryDemographics, 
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
        const data = ref<null | QuerySummaryDemographics>(null);
        const error = ref<Error | null>(null);

        // A reload requested while a request runs (a second filter commit, a session update)
        // is not dropped: the request is repeated with the then current filters, and the
        // response of the outdated request is discarded, so the last commit always wins.
        let pending = false;
        const fetchDemographics = async () => {
            try {
                const result = await api.query.getDemographics(props.queryId, queryFilterStore.buildURLRecord());

                if (!pending) {
                    error.value = null;
                    data.value = result;
                }
            } catch (e) {
                if (!pending) {
                    error.value = Error.isError(e) ? e : new Error('Failed to load demographics');
                    data.value = null;
                }
            }
        };

        const load = async () => {
            if (busy.value) {
                pending = true;

                return;
            }

            busy.value = true;

            try {
                do {
                    pending = false;
                    await fetchDemographics();
                } while (pending);
            } finally {
                busy.value = false;
            }
        };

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
        <DQuerySummaryDemographics
            :entity="data"
            :with-totals="true"
            :with-axis-labels="true"
        />
    </template>
    <template v-else-if="busy">
        <div>
            <h5>Allgemein</h5>
            <div class="flex flex-row gap-2">
                <div class="entity-card text-center mb-3 w-full">
                    <h6 class="section-label">
                        Patienten pro Standort
                    </h6>
                    <VCPlaceholder
                        v-for="i in 4"
                        :key="i"
                        :width="50 + i * 10 + '%'"
                        animation="wave"
                        class="mb-2"
                    />
                </div>
                <div class="entity-card text-center mb-3 w-full">
                    <h6 class="section-label">
                        Geschlechterverteilung
                    </h6>
                    <VCPlaceholder
                        v-for="i in 4"
                        :key="i"
                        :width="50 + i * 10 + '%'"
                        animation="wave"
                        class="mb-2"
                    />
                </div>
            </div>
            <div class="entity-card text-center mb-3 w-full">
                <h6 class="section-label">
                    Altersverteilung
                </h6>
                <VCPlaceholder
                    v-for="i in 4"
                    :key="i"
                    :width="40 + i * 15 + '%'"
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

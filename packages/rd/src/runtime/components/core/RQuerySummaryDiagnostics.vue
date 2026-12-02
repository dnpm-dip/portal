<script lang="ts">
import { wrapFnWithBusyState } from '@authup/client-web-kit';
import {
    DKVChart,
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
import { injectHTTPClient } from '../../core';
import type { QuerySummaryDiagnostics } from '../../domains';

export default defineComponent({
    components: {
        DKVChart,
        DQuerySummaryGrouped,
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
        const data = ref<null | QuerySummaryDiagnostics>(null);
        const error = ref<Error | null>(null);
        const load = wrapFnWithBusyState(busy, async () => {
            try {
                error.value = null;
                data.value = await api.query.getDiagnostics(props.queryId, queryFilterStore.buildURLRecord());
            } catch (e) {
                error.value = Error.isError(e) ? e : new Error('Failed to load diagnostics');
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
            <h5>Gesamtverteilung</h5>

            <div class="flex flex-wrap -mx-2">
                <div class="w-full px-2 xl:w-6/12">
                    <div class="entity-card text-center mb-3 w-full">
                        <h6 class="section-label text-center">
                            Diagnose Kategorien
                        </h6>
                        <DKVChart :items="data.overallDistributions.diagnoses.elements" />
                    </div>
                </div>
                <div class="w-full px-2 xl:w-6/12">
                    <div class="entity-card text-center mb-3 w-full">
                        <h6 class="section-label text-center">
                            HPOTermen
                        </h6>
                        <DKVChart
                            :items="data.overallDistributions.hpoTerms.elements"
                        />
                    </div>
                </div>
            </div>

            <hr>

            <h5>Verteilung nach Varianten</h5>

            <DQuerySummaryGrouped
                :label="'Variante'"
                :items="data.distributionsByVariant"
            >
                <template #default="{ item }">
                    <div class="flex flex-wrap -mx-2">
                        <div class="w-full px-2 xl:w-6/12">
                            <div class="entity-card text-center mb-3 w-full">
                                <h6 class="section-label text-center">
                                    Diagnose Kategorien
                                </h6>
                                <DKVChart :items="item.value.diagnoses.elements" />
                            </div>
                        </div>
                        <div class="w-full px-2 xl:w-6/12">
                            <div class="entity-card text-center mb-3 w-full">
                                <h6 class="section-label text-center">
                                    HPO Termen
                                </h6>
                                <DKVChart :items="item.value.hpoTerms.elements" />
                            </div>
                        </div>
                    </div>
                </template>
            </DQuerySummaryGrouped>
        </div>
    </template>
    <template v-else-if="busy">
        <div>
            <h5>Gesamtverteilung</h5>
            <div class="flex flex-wrap -mx-2">
                <div class="w-full px-2 xl:w-6/12">
                    <div class="entity-card text-center mb-3 w-full">
                        <h6 class="section-label text-center">
                            Diagnose Kategorien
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
                <div class="w-full px-2 xl:w-6/12">
                    <div class="entity-card text-center mb-3 w-full">
                        <h6 class="section-label text-center">
                            HPOTermen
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

            <hr>

            <h5>Verteilung nach Varianten</h5>
            <div class="entity-card text-center mb-3 w-full">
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

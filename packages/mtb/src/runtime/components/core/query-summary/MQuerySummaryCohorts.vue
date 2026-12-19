<script lang="ts">
import { type Coding, type DistributionConceptsCount, isCoding } from '@dnpm-dip/http-kit';
import {
    QueryEventBusEventName,
    injectQueryEventBus,
    useQueryFilterStore,
} from '@dnpm-dip/vue';
import { VCButton } from '@vuecs/button';
import { VCAlert } from '@vuecs/elements';
import { VCIcon } from '@vuecs/icon';
import { VCPlaceholder } from '@vuecs/placeholder';
import { isClientError } from 'hapic';
import {
    computed,
    defineComponent,
    onUnmounted,
    ref,
} from 'vue';
import { QueryFilterURLKey } from '../../../constants';
import { injectHTTPClient } from '../../../core/http-client';
import type { QuerySummaryCohorts } from '../../../domains';

type CohortBar = {
    coding: Coding,
    label: string,
    count: number,
    percent: number,
    width: string,
    selected: boolean
};

type CohortSection = {
    id: 'source' | 'memberships',
    title: string,
    // Only membership bars filter: the gateway's cohort[code] filter matches memberships,
    // so a click on a source bar would select more patients than the bar counts.
    interactive: boolean,
    bars: CohortBar[]
};

export default defineComponent({
    components: {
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
        const data = ref<null | QuerySummaryCohorts>(null);
        const error = ref<Error | null>(null);
        const unsupported = ref(false);

        // A reload requested while a request runs (a second filter commit, a session update)
        // is not dropped: the request is repeated with the then current filters, and the
        // response of the outdated request is discarded, so the last commit always wins.
        let pending = false;
        const fetchSummary = async () => {
            try {
                const result = await api.query.getCohorts(props.queryId, queryFilterStore.buildURLRecord());

                if (!pending) {
                    error.value = null;
                    data.value = result;
                }
            } catch (e) {
                if (pending) {
                    return;
                }

                data.value = null;

                if (isClientError(e) && e.response?.status === 404) {
                    unsupported.value = true;
                } else {
                    error.value = Error.isError(e) ? e : new Error('Failed to load cohorts');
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
                    await fetchSummary();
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

        const selected = computed(() => queryFilterStore.getItems(QueryFilterURLKey.COHORT_CODE)
            .filter((item) => isCoding(item))
            .map((item) => item.code));

        const toBars = (
            distribution: DistributionConceptsCount<Coding>,
            interactive: boolean,
        ) : CohortBar[] => distribution.elements
            .map((element) => ({
                coding: element.key,
                label: element.key.display || element.key.code,
                count: element.value.count,
                percent: element.value.percent,
                width: `${Math.min(100, Math.max(0, element.value.percent))}%`,
                selected: interactive && selected.value.includes(element.key.code),
            }))
            .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, 'de'));

        const sections = computed<CohortSection[]>(() => {
            if (!data.value) {
                return [];
            }

            return [
                {
                    id: 'source',
                    title: 'Quell-Kohorte',
                    interactive: false,
                    bars: toBars(data.value.sourceCohortDistribution, false),
                },
                {
                    id: 'memberships',
                    title: 'Kohorten-Zugehörigkeit',
                    interactive: true,
                    bars: toBars(data.value.cohortDistribution, true),
                },
            ];
        });

        const empty = computed(() => !!data.value && (
            data.value.patientCount === 0 ||
            sections.value.every((section) => section.bars.length === 0)
        ));

        const formatPercent = (value: number) => `${value.toLocaleString('de-DE', {
            minimumFractionDigits: 1,
            maximumFractionDigits: 1,
        })} %`;

        const barTitle = (bar: CohortBar, patientCount: number, interactive: boolean) => (interactive ?
            `${bar.label}: ${bar.count} von ${patientCount} Patienten (${formatPercent(bar.percent)}). ` +
            'Klicken, um nach dieser Kohorte zu filtern.' :
            `${bar.label}: Quell-Kohorte von ${bar.count} der ${patientCount} Patienten (${formatPercent(bar.percent)}).`);

        const handleClick = (coding: Coding) => {
            if (queryFilterStore.hasItem(QueryFilterURLKey.COHORT_CODE, coding)) {
                queryFilterStore.setItems(QueryFilterURLKey.COHORT_CODE, []);
            } else {
                queryFilterStore.setItems(QueryFilterURLKey.COHORT_CODE, [coding]);
            }

            queryFilterStore.setActive('cohort');
            queryFilterStore.commit();
        };

        return {
            busy,
            data,
            empty,
            error,
            unsupported,
            sections,
            load,
            formatPercent,
            barTitle,
            handleClick,
        };
    },
});
</script>
<template>
    <section
        v-if="!unsupported"
        aria-labelledby="query-summary-cohorts-heading"
    >
        <h5
            id="query-summary-cohorts-heading"
            class="section-label"
        >
            <VCIcon name="fa6-solid:layer-group" /> Kohorten
        </h5>
        <template v-if="data">
            <p
                v-if="empty"
                class="entity-card mb-3 text-sm text-fg-muted"
            >
                Für die Patienten dieser Auswahl sind keine Kohorten hinterlegt.
            </p>
            <template v-else>
                <div class="grid gap-3 md:grid-cols-2">
                    <div
                        v-for="section in sections"
                        :key="section.id"
                        class="entity-card"
                        :data-cohort-section="section.id"
                    >
                        <h6 class="section-label">
                            {{ section.title }} (N = {{ data.patientCount }})
                        </h6>
                        <ul class="mb-0 flex flex-col gap-1">
                            <li
                                v-for="bar in section.bars"
                                :key="bar.coding.code"
                                data-cohort-bar
                            >
                                <component
                                    :is="section.interactive ? 'button' : 'div'"
                                    v-bind="section.interactive ? { type: 'button', 'aria-pressed': bar.selected ? 'true' : 'false' } : {}"
                                    class="grid w-full grid-cols-[minmax(0,12rem)_minmax(3rem,1fr)_max-content]
                                           items-center gap-2 rounded-sm px-1 py-0.5 text-left text-sm"
                                    :class="section.interactive ? ['cursor-pointer', 'hover:bg-bg-muted', { 'font-semibold': bar.selected }] : []"
                                    :title="barTitle(bar, data.patientCount, section.interactive)"
                                    v-on="section.interactive ? { click: () => handleClick(bar.coding) } : {}"
                                >
                                    <span class="truncate">{{ bar.label }}</span>
                                    <span
                                        class="block h-3 overflow-hidden rounded-full bg-bg-muted"
                                        aria-hidden="true"
                                    >
                                        <span
                                            class="block h-full rounded-full"
                                            :class="section.id === 'source' ? 'bg-primary-700' : 'bg-primary-500'"
                                            :style="{ width: bar.width }"
                                            data-cohort-bar-fill
                                        />
                                    </span>
                                    <span class="whitespace-nowrap text-xs tabular-nums text-fg-muted">
                                        {{ bar.count }} ({{ formatPercent(bar.percent) }})
                                    </span>
                                </component>
                            </li>
                        </ul>
                    </div>
                </div>
                <p class="mb-3 mt-2 text-xs text-fg-muted">
                    Ein Patient kann mehreren Kohorten angehören; Prozentangaben beziehen sich auf alle N Patienten.
                </p>
            </template>
        </template>
        <template v-else-if="busy">
            <div class="grid gap-3 md:grid-cols-2">
                <div
                    v-for="title in ['Quell-Kohorte', 'Kohorten-Zugehörigkeit']"
                    :key="title"
                    class="entity-card mb-3"
                >
                    <h6 class="section-label">
                        {{ title }}
                    </h6>
                    <VCPlaceholder
                        v-for="i in 4"
                        :key="i"
                        :width="40 + i * 12 + '%'"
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
    </section>
</template>

<script lang="ts">
import {
    type Coding,
    type CohortGroupRow,
    buildCohortGroupRows,
    isCoding,
} from '@dnpm-dip/http-kit';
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
    key: string,
    // A group with one cohort in the distribution is shown as that cohort.
    kind: 'cohort' | 'group' | 'child',
    coding: Coding,
    // The cohorts a click filters by: the cohort, or every cohort of the group.
    members: Coding[],
    label: string,
    count: number,
    percent: number,
    width: string,
    pressed: 'true' | 'false' | 'mixed',
    // Number of cohorts a group shows when expanded.
    size: number,
    expanded: boolean
};

type CohortSection = {
    id: 'source' | 'memberships',
    title: string,
    // Only membership bars filter: the gateway's cohort[code] filter matches memberships,
    // so a click on a source bar would select more patients than the bar counts.
    interactive: boolean,
    // Some bar is a group with several cohorts, so every bar gets a column for the toggle.
    expandable: boolean,
    // The visible bars: the cohorts of an expanded group follow the group.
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

        // Expanded or collapsed by the user; otherwise a group is expanded when some, but not all, of its cohorts are selected.
        const expanded = ref<Record<string, boolean>>({});

        const pressedOf = (members: Coding[]) : CohortBar['pressed'] => {
            const count = members.filter((member) => selected.value.includes(member.code)).length;

            if (count === 0) {
                return 'false';
            }

            return count === members.length ? 'true' : 'mixed';
        };

        const toBar = (
            key: string,
            kind: CohortBar['kind'],
            item: {
                coding: Coding, 
                count: number, 
                percent: number 
            },
            members: Coding[],
            interactive: boolean,
        ) : CohortBar => ({
            key,
            kind,
            coding: item.coding,
            members,
            label: item.coding.display || item.coding.code,
            count: item.count,
            percent: item.percent,
            width: `${Math.min(100, Math.max(0, item.percent))}%`,
            pressed: interactive ? pressedOf(members) : 'false',
            size: 0,
            expanded: false,
        });

        const toBars = (
            id: CohortSection['id'],
            rows: CohortGroupRow[],
            interactive: boolean,
        ) : CohortBar[] => rows.flatMap((row) => {
            const [cohort] = row.children;

            if (cohort && row.children.length === 1) {
                return [toBar(`${id}:${row.coding.code}`, 'cohort', cohort, [cohort.coding], interactive)];
            }

            const group = toBar(`${id}:${row.coding.code}`, 'group', row, row.members, interactive);

            group.size = row.children.length;
            group.expanded = group.size > 1 && (expanded.value[group.key] ?? group.pressed === 'mixed');

            if (!group.expanded) {
                return [group];
            }

            return [
                group,
                ...row.children.map((child) => toBar(`${group.key}/${child.coding.code}`, 'child', child, [child.coding], interactive)),
            ];
        });

        const toSection = (
            id: CohortSection['id'],
            title: string,
            rows: CohortGroupRow[],
            interactive: boolean,
        ) : CohortSection => {
            const bars = toBars(id, rows, interactive);

            return {
                id,
                title,
                interactive,
                expandable: bars.some((bar) => bar.size > 1),
                bars,
            };
        };

        const sections = computed<CohortSection[]>(() => {
            if (!data.value) {
                return [];
            }

            return [
                toSection(
                    'source',
                    'Quell-Kohorte',
                    buildCohortGroupRows(data.value.sourceGroupDistribution, data.value.sourceCohortDistribution, data.value.groups),
                    false,
                ),
                toSection(
                    'memberships',
                    'Kohorten-Zugehörigkeit',
                    buildCohortGroupRows(data.value.groupDistribution, data.value.cohortDistribution, data.value.groups),
                    true,
                ),
            ];
        });

        const grouped = computed(() => sections.value.some((section) => section.expandable));

        const empty = computed(() => !!data.value && (
            data.value.patientCount === 0 ||
            sections.value.every((section) => section.bars.length === 0)
        ));

        const formatPercent = (value: number) => `${value.toLocaleString('de-DE', {
            minimumFractionDigits: 1,
            maximumFractionDigits: 1,
        })} %`;

        const barTitle = (bar: CohortBar, patientCount: number, interactive: boolean) => {
            if (bar.kind === 'group') {
                return interactive ?
                    `${bar.label}: ${bar.count} von ${patientCount} Patienten in mindestens einer Kohorte dieser Sammlung ` +
                    `(${formatPercent(bar.percent)}). Klicken, um nach allen Kohorten dieser Sammlung zu filtern.` :
                    `${bar.label}: Quell-Kohorte aus dieser Sammlung bei ${bar.count} der ${patientCount} Patienten (${formatPercent(bar.percent)}).`;
            }

            return interactive ?
                `${bar.label}: ${bar.count} von ${patientCount} Patienten (${formatPercent(bar.percent)}). ` +
                'Klicken, um nach dieser Kohorte zu filtern.' :
                `${bar.label}: Quell-Kohorte von ${bar.count} der ${patientCount} Patienten (${formatPercent(bar.percent)}).`;
        };

        const barClass = (bar: CohortBar, section: CohortSection) => [
            section.interactive ? ['cursor-pointer', 'hover:bg-bg-muted', { 'font-semibold': bar.pressed === 'true' }] : [],
            { 'min-w-0 flex-1': section.expandable },
        ];

        const toggleLabel = (bar: CohortBar) => `${bar.label}: ${bar.size} Kohorten ${bar.expanded ? 'ausblenden' : 'anzeigen'}`;

        const toggleGroup = (bar: CohortBar) => {
            expanded.value = { ...expanded.value, [bar.key]: !bar.expanded };
        };

        // A bar whose cohorts are the whole selection clears the cohort filter, any other bar
        // (also one inside a broader selection) replaces it with its cohorts.
        const handleClick = (bar: CohortBar) => {
            const codes = new Set(selected.value);
            const allSelected = bar.members.every((member) => codes.has(member.code));

            if (allSelected && codes.size === bar.members.length) {
                queryFilterStore.setItems(QueryFilterURLKey.COHORT_CODE, []);
            } else {
                queryFilterStore.setItems(QueryFilterURLKey.COHORT_CODE, bar.members);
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
            grouped,
            load,
            formatPercent,
            barTitle,
            barClass,
            toggleLabel,
            toggleGroup,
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
                                :key="bar.key"
                                :class="{ 'flex items-center gap-1': section.expandable }"
                                data-cohort-bar
                                :data-cohort-group="bar.kind === 'group' ? bar.coding.code : undefined"
                                :data-cohort-child="bar.kind === 'child' ? '' : undefined"
                            >
                                <component
                                    :is="section.interactive ? 'button' : 'div'"
                                    v-bind="section.interactive ? { type: 'button', 'aria-pressed': bar.pressed } : {}"
                                    class="grid w-full grid-cols-[minmax(0,12rem)_minmax(3rem,1fr)_max-content]
                                           items-center gap-2 rounded-sm px-1 py-0.5 text-left text-sm"
                                    :class="barClass(bar, section)"
                                    :title="barTitle(bar, data.patientCount, section.interactive)"
                                    v-on="section.interactive ? { click: () => handleClick(bar) } : {}"
                                >
                                    <span
                                        class="truncate"
                                        :class="{ 'ps-4': bar.kind === 'child' }"
                                    >{{ bar.label }}</span>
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
                                <button
                                    v-if="bar.size > 1"
                                    type="button"
                                    class="flex w-12 shrink-0 cursor-pointer items-center justify-end gap-1 rounded-sm px-1 py-0.5
                                           text-xs tabular-nums text-fg-muted hover:bg-bg-muted"
                                    :aria-expanded="bar.expanded ? 'true' : 'false'"
                                    :aria-label="toggleLabel(bar)"
                                    :title="toggleLabel(bar)"
                                    data-cohort-group-toggle
                                    @click="toggleGroup(bar)"
                                >
                                    <VCIcon :name="bar.expanded ? 'fa6-solid:chevron-up' : 'fa6-solid:chevron-down'" />
                                    {{ bar.size }}
                                </button>
                                <span
                                    v-else-if="section.expandable"
                                    class="w-12 shrink-0"
                                    aria-hidden="true"
                                />
                            </li>
                        </ul>
                    </div>
                </div>
                <p class="mb-3 mt-2 text-xs text-fg-muted">
                    Ein Patient kann mehreren Kohorten angehören; Prozentangaben beziehen sich auf alle N Patienten.
                    <template v-if="grouped">
                        Eine Sammlung zählt jeden Patienten einmal, auch wenn er mehreren ihrer Kohorten angehört.
                    </template>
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

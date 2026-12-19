<script lang="ts">
import { VCFormCheckbox, VCFormCheckboxGroup } from '@vuecs/forms';
import { VCIcon } from '@vuecs/icon';
import { VCPagination } from '@vuecs/pagination';
import {
    computed,
    defineComponent,
    onUnmounted,
    ref,
} from 'vue';
import {
    type Coding,
    type CohortGroup,
    buildCohortGroups,
    isCoding,
    toCoding,
} from '@dnpm-dip/http-kit';
import {
    DQueryFilterBox,
    QueryEventBusEventName,
    injectQueryEventBus,
    useQueryFilterStore,
} from '@dnpm-dip/vue';
import { QueryFilterURLKey } from '../../../constants';
import { injectHTTPClient } from '../../../core/http-client';

export default defineComponent({
    components: {
        DQueryFilterBox,
        VCFormCheckbox,
        VCFormCheckboxGroup,
        VCIcon,
        VCPagination,
    },
    props: {
        queryId: {
            type: String,
            required: true,
        },
    },
    async setup(props) {
        const store = useQueryFilterStore();
        const eventBus = injectQueryEventBus();
        const httpClient = injectHTTPClient();

        const items = ref<string[]>([]);
        const itemsAvailable = ref<Coding[]>([]);
        const itemsAvailableInitialized = ref<boolean>(false);
        const groups = ref<CohortGroup[]>([]);

        const load = async () => {
            try {
                const response = await httpClient.query.getCohortFilter(props.queryId);

                if (
                    response &&
                    response.code
                ) {
                    itemsAvailable.value = [...response.code]
                        .sort((a, b) => a.code.localeCompare(b.code));
                    groups.value = buildCohortGroups(itemsAvailable.value, response.groups);
                }
            } catch {
                itemsAvailable.value = [];
                groups.value = [];
            } finally {
                itemsAvailableInitialized.value = true;
            }
        };

        const offset = ref(0);
        const limit = ref(10);
        const total = computed<number>(() => groups.value.length);

        const availableSubset = computed(() => {
            if (groups.value.length === 0) {
                return [];
            }

            const startIndex = offset.value > 0 ? offset.value - 1 : offset.value;

            return groups.value
                .slice(startIndex, startIndex + limit.value);
        });

        const codesOf = (group: CohortGroup) => group.cohorts.map((cohort) => cohort.code);

        const partlySelected = (group: CohortGroup) => {
            const count = group.cohorts.filter((cohort) => items.value.includes(cohort.code)).length;

            return count > 0 && count < group.cohorts.length;
        };

        // Expanded or collapsed by the user; otherwise a group is expanded when some, but not all, of its cohorts
        // are selected as the filter is adopted. A checkbox click does not expand or collapse its group, which
        // would unmount the checkbox in use.
        const expanded = ref<Record<string, boolean>>({});
        const autoExpanded = ref<string[]>([]);

        const isExpanded = (group: CohortGroup) => expanded.value[group.group.code] ?? autoExpanded.value.includes(group.group.code);

        const toggleGroup = (group: CohortGroup) => {
            expanded.value = { ...expanded.value, [group.group.code]: !isExpanded(group) };
        };

        const toggleLabel = (group: CohortGroup) => `${group.group.display || group.group.code}: ${group.cohorts.length} Kohorten ${isExpanded(group) ? 'ausblenden' : 'anzeigen'}`;

        const loadPage = (pagination: { limit: number; offset: number }) => {
            limit.value = pagination.limit;
            offset.value = pagination.offset;
        };

        const init = () => {
            const availableCodes = itemsAvailable.value.map((el) => el.code);
            const storeItems = store.getItems(QueryFilterURLKey.COHORT_CODE)
                .filter((el) => isCoding(el))
                .map((el) => el.code)
                .filter((code) => availableCodes.includes(code));

            if (storeItems.length === 0) {
                items.value = availableCodes;
                autoExpanded.value = [];

                return;
            }

            items.value = storeItems;
            autoExpanded.value = groups.value
                .filter((group) => partlySelected(group))
                .map((group) => group.group.code);

            const index = groups.value.findIndex((group) => codesOf(group).includes(storeItems[0]!));

            if (index === -1) {
                return;
            }

            offset.value = index === 0 ?
                0 :
                Math.floor((index + 1) / limit.value) * limit.value;
        };

        const listenForFilterUpdates = ref(true);
        const removeFilterUpdatedHandler = eventBus.on(
            QueryEventBusEventName.FILTER_UPDATED,
            (key) => {
                if (
                    key !== QueryFilterURLKey.COHORT_CODE ||
                    !listenForFilterUpdates.value
                ) {
                    return;
                }

                init();
            },
        );

        onUnmounted(() => removeFilterUpdatedHandler());

        const setFilter = () => {
            const data : Coding[] = [];

            if (itemsAvailable.value.length !== items.value.length) {
                data.push(...items.value.map((el) => toCoding(el)));
            }

            listenForFilterUpdates.value = false;
            store.setItems(QueryFilterURLKey.COHORT_CODE, data);
            listenForFilterUpdates.value = true;
        };

        const reset = () => {
            items.value = itemsAvailable.value.map((el) => el.code);

            setFilter();
        };

        Promise.resolve()
            .then(() => load())
            .then(() => init());

        const handleChanged = () => {
            setFilter();
        };

        const active = computed(() => store.getItems(QueryFilterURLKey.COHORT_CODE).length > 0);

        return {
            items,
            itemsAvailable,
            itemsAvailableInitialized,
            groups,

            codesOf,
            isExpanded,
            toggleGroup,
            toggleLabel,

            active,

            handleChanged,
            reset,

            availableSubset,
            total,
            limit,
            offset,
            loadPage,
        };
    },
});
</script>
<template>
    <DQueryFilterBox
        v-if="itemsAvailable.length > 0 || active"
        :name="'cohort'"
        :active="active"
        @reset="reset"
    >
        <template #title>
            <VCIcon name="fa6-solid:layer-group" /> Kohorte
        </template>
        <template #default>
            <div class="flex flex-col gap-2">
                <VCFormCheckboxGroup
                    v-for="group in availableSubset"
                    :key="group.group.code"
                    v-model="items"
                    :all-values="codesOf(group)"
                    @update:model-value="handleChanged"
                >
                    <div
                        v-if="group.cohorts.length > 1"
                        class="flex items-center gap-1"
                        :title="group.group.code"
                        :data-cohort-group="group.group.code"
                    >
                        <VCFormCheckbox
                            :parent="true"
                            :label="true"
                            :label-content="group.group.display || group.group.code"
                        />
                        <button
                            type="button"
                            class="ms-auto flex shrink-0 cursor-pointer items-center gap-1 rounded-sm px-1
                                   text-xs tabular-nums text-fg-muted hover:bg-bg-muted"
                            :aria-expanded="isExpanded(group) ? 'true' : 'false'"
                            :aria-label="toggleLabel(group)"
                            :title="toggleLabel(group)"
                            data-cohort-group-toggle
                            @click="toggleGroup(group)"
                        >
                            <VCIcon :name="isExpanded(group) ? 'fa6-solid:chevron-up' : 'fa6-solid:chevron-down'" />
                            {{ group.cohorts.length }}
                        </button>
                    </div>
                    <div
                        v-if="group.cohorts.length === 1 || isExpanded(group)"
                        class="flex flex-col gap-2"
                        :class="{ 'ms-5': group.cohorts.length > 1 }"
                    >
                        <div
                            v-for="item in group.cohorts"
                            :key="item.code"
                            class="form-check"
                            :title="item.code"
                        >
                            <VCFormCheckbox
                                :label="true"
                                :label-content="item.display || item.code"
                                :value="item.code"
                            />
                        </div>
                    </div>
                </VCFormCheckboxGroup>

                <div
                    v-if="total > limit"
                    class="ms-auto me-auto"
                >
                    <VCPagination
                        :total="total"
                        :offset="offset"
                        :limit="limit"
                        @load="loadPage"
                    />
                </div>
            </div>
        </template>
    </DQueryFilterBox>
</template>

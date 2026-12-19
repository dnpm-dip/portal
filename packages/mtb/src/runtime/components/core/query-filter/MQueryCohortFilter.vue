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

        const load = async () => {
            try {
                const response = await httpClient.query.getCohortFilter(props.queryId);

                if (
                    response &&
                    response.code
                ) {
                    itemsAvailable.value = [...response.code]
                        .sort((a, b) => a.code.localeCompare(b.code));
                }
            } catch {
                itemsAvailable.value = [];
            } finally {
                itemsAvailableInitialized.value = true;
            }
        };

        const offset = ref(0);
        const limit = ref(10);
        const total = computed<number>(() => itemsAvailable.value.length);

        const availableSubset = computed(() => {
            if (itemsAvailable.value.length === 0) {
                return [];
            }

            const startIndex = offset.value > 0 ? offset.value - 1 : offset.value;

            return itemsAvailable.value
                .slice(startIndex, startIndex + limit.value);
        });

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

                return;
            }

            items.value = storeItems;

            const index = itemsAvailable.value.findIndex((el) => el.code === storeItems[0]);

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
                    v-model="items"
                    @update:model-value="handleChanged"
                >
                    <template
                        v-for="item in availableSubset"
                        :key="item.code"
                    >
                        <div
                            class="form-check"
                            :title="item.code"
                        >
                            <VCFormCheckbox
                                :label="true"
                                :label-content="item.display || item.code"
                                :value="item.code"
                            />
                        </div>
                    </template>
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

<!--
  - Copyright (c) 2024.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->

<script lang="ts">
import { VCFormCheckboxGroup } from '@vuecs/forms';
import type { PropType } from 'vue';
import {
    computed,
    defineComponent,
    onUnmounted,
    ref,
} from 'vue';
import {
    type CodingGroup,
    isCodingGroup,
    toCodingGroup,
} from '@dnpm-dip/http-kit';
import {
    DQueryFilterBox,
    QueryEventBusEventName,
    injectQueryEventBus,
    useQueryFilterStore,
} from '@dnpm-dip/vue';
import { QueryFilterURLKey } from '../../../constants';
import { injectHTTPClient } from '../../../core/http-client';
import type { QueryTherapyRecommendedFilter } from '../../../domains';

export default defineComponent({
    components: { DQueryFilterBox, VCFormCheckboxGroup },
    props: {
        busy: {
            type: Boolean,
            default: false,
        },
        queryId: {
            type: String,
            required: true,
        },
        type: {
            type: String as PropType<'recommended' | 'used'>,
            required: true,
        },
    },
    emits: ['commited'],
    async setup(props) {
        const store = useQueryFilterStore();
        const eventBus = injectQueryEventBus();
        const httpClient = injectHTTPClient();

        const items = ref<string[]>([]);
        const itemsAvailable = ref<CodingGroup[]>([]);
        const itemsAvailableInitialized = ref<boolean>(false);

        const load = async () => {
            try {
                let response : QueryTherapyRecommendedFilter;

                if (props.type === 'recommended') {
                    response = await httpClient.query.getTherapyRecommendedFilter(props.queryId);
                } else {
                    response = await httpClient.query.getTherapyImplementedFilter(props.queryId);
                }

                if (
                    response &&
                    response.medication
                ) {
                    itemsAvailable.value = response.medication
                        .map((group) => toCodingGroup(group));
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

            let startIndex : number;

            if (offset.value > 0) {
                startIndex = offset.value - 1;
            } else {
                startIndex = offset.value;
            }

            const endIndex : number = startIndex + limit.value;

            return itemsAvailable.value
                .slice(startIndex, endIndex);
        });

        const loadPage = (pagination: { limit: number; offset: number }) => {
            limit.value = pagination.limit;
            offset.value = pagination.offset;
        };

        const storeKey = computed(() => {
            if (props.type === 'recommended') {
                return QueryFilterURLKey.THERAPY_RECOMMENDED;
            }

            return QueryFilterURLKey.THERAPY_IMPLEMENTED;
        });

        // todo: refactor
        const init = () => {
            const availableIds = itemsAvailable.value.map((el) => el.id);
            const storeItems = store.getItems(storeKey.value)
                .filter((el) => isCodingGroup(el))
                .map((el) => el.id)
                .filter((id) => availableIds.includes(id));

            if (storeItems.length === 0) {
                items.value = availableIds;

                return;
            }

            items.value = storeItems;

            const [item] = storeItems;

            if (!item) {
                return;
            }

            const index = itemsAvailable.value.findIndex((el) => el.id === item);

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
                    key !== storeKey.value ||
                    !listenForFilterUpdates.value
                ) {
                    return;
                }

                init();
            },
        );

        onUnmounted(() => removeFilterUpdatedHandler());

        const setFilter = () => {
            const data : CodingGroup[] = [];

            if (itemsAvailable.value.length !== items.value.length) {
                for (let i = 0; i < items.value.length; i++) {
                    const entry = itemsAvailable.value.find((el) => el.id === items.value[i]);

                    if (!entry) {
                        continue;
                    }

                    data.push(entry);
                }
            }

            listenForFilterUpdates.value = false;
            store.setItems(storeKey.value, data);
            listenForFilterUpdates.value = true;
        };

        const reset = () => {
            items.value = itemsAvailable.value.map((el) => el.id);

            setFilter();
        };

        Promise.resolve()
            .then(() => load())
            .then(() => init());

        const handleChanged = () => {
            setFilter();
        };

        const active = computed(() => store.getItems(storeKey.value).length > 0);

        return {
            items,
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
        :name="type"
        :active="active"
        @reset="reset"
    >
        <template #title>
            <template v-if="type === 'recommended'">
                <VCIcon name="fa6-solid:pills" /> Therapien: Empfohlen
            </template>
            <template v-else>
                <VCIcon name="fa6-solid:pills" /> Therapien: Umgesetzt
            </template>
        </template>
        <template #default>
            <div class=" flex-col gap-1 flex">
                <div class="flex flex-col gap-2">
                    <VCFormCheckboxGroup
                        v-model="items"
                        @update:model-value="handleChanged"
                    >
                        <template
                            v-for="item in availableSubset"
                            :key="item.id"
                        >
                            <div class="form-check">
                                <VCFormCheckbox
                                    :label="true"
                                    :value="item.id"
                                >
                                    <template #label="labelProps">
                                        <label :for="labelProps.id">
                                            <div class="flex flex-col">
                                                <template
                                                    v-for="sub in item.children"
                                                    :key="sub.code"
                                                >
                                                    <div>
                                                        {{ sub.display }}
                                                    </div>
                                                </template>
                                            </div>
                                        </label>
                                    </template>
                                </VCFormCheckbox>
                            </div>
                        </template>
                    </VCFormCheckboxGroup>

                    <div class="ms-auto me-auto">
                        <VCPagination
                            :total="total"
                            :offset="offset"
                            :limit="limit"
                            @load="loadPage"
                        />
                    </div>
                </div>
            </div>
        </template>
    </DQueryFilterBox>
</template>

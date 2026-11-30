<script lang="ts">
import { VCFormCheckboxGroup } from '@vuecs/forms';
import {
    computed,
    defineComponent,
    ref,
} from 'vue';
import {
    type Coding,
    isCoding,
} from '@dnpm-dip/http-kit';
import {
    DQueryFilterBox,
    useQueryFilterStore,
} from '@dnpm-dip/vue';
import { QueryURLFilterKey } from '../../constants';
import { injectHTTPClient } from '../../core';
import type { QueryDiagnosisFilter } from '../../domains';

export default defineComponent({
    components: { DQueryFilterBox, VCFormCheckboxGroup },
    props: {
        queryId: {
            type: String,
            required: true,
        },
        busy: {
            type: Boolean,
            default: false,
        },
    },
    emits: ['submit'],
    async setup(props) {
        const store = useQueryFilterStore();
        const httpClient = injectHTTPClient();

        const available = ref<QueryDiagnosisFilter>({});
        const availableInitialized = ref<boolean>(false);

        const load = async () => {
            try {
                available.value = await httpClient.query.getDiagnosisFilter(props.queryId);
            } catch {
                available.value = {};
            } finally {
                availableInitialized.value = true;
            }
        };

        const category = ref<string[]>([]);

        const reset = () => {
            if (available.value.category) {
                category.value = available.value.category.map((el) => el.code);
            }

            store.setItems(QueryURLFilterKey.DIAGNOSIS_CATEGORY, []);
        };

        const init = () => {
            const availableCodes = (available.value.category || []).map((el) => el.code);
            const storeItems = store.getItems(QueryURLFilterKey.DIAGNOSIS_CATEGORY)
                .filter((el) => isCoding(el))
                .map((el) => el.code)
                .filter((code) => availableCodes.includes(code));

            if (storeItems.length === 0) {
                category.value = availableCodes;

                return;
            }

            category.value = storeItems;
        };

        Promise.resolve()
            .then(() => load())
            .then(() => init());

        const handleChanged = () => {
            if (!available.value.category) {
                return;
            }

            if (available.value.category.length === category.value.length) {
                store.setItems(QueryURLFilterKey.DIAGNOSIS_CATEGORY, []);

                return;
            }

            const data : Coding[] = [];

            for (let i = 0; i < category.value.length; i++) {
                const index = available.value.category.findIndex((el) => el.code === category.value[i]);
                const found = index !== -1 ? available.value.category[index] : undefined;

                if (found) {
                    data.push(found);
                }
            }

            store.setItems(QueryURLFilterKey.DIAGNOSIS_CATEGORY, data);
        };

        const active = computed(() => store.getItems(QueryURLFilterKey.DIAGNOSIS_CATEGORY).length > 0);

        return {
            available,
            availableInitialized,

            category,

            active,

            handleChanged,

            reset,
        };
    },
});
</script>
<template>
    <DQueryFilterBox
        :name="'diagnosis'"
        :active="active"
        @reset="reset"
    >
        <template #title>
            <VCIcon name="fa6-solid:stethoscope" /> Diagnose
        </template>
        <template #default>
            <div
                v-if="available.category"
                class="mb-3"
            >
                <h6><VCIcon name="fa6-solid:tags" /> Kategorie</h6>

                <VCFormCheckboxGroup
                    v-model="category"
                    @update:model-value="handleChanged"
                >
                    <template
                        v-for="item in available.category"
                        :key="item.code"
                    >
                        <div class="form-check">
                            <VCFormCheckbox
                                :label="true"
                                :label-content="(item.display || item.code)"
                                :value="item.code"
                            />
                        </div>
                    </template>
                </VCFormCheckboxGroup>
            </div>
        </template>
    </DQueryFilterBox>
</template>

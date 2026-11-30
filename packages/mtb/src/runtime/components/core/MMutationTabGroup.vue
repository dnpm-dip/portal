<script lang="ts">
import type { CodeSystemConcept } from '@dnpm-dip/http-kit';
import {
    DCodeSystem,
    DCollectionTransform,
    type FormTabInput,
} from '@dnpm-dip/vue';
import { VCButton } from '@vuecs/button';
import { 
    VCFormCheckbox, 
    VCFormGroup, 
    VCFormSelect, 
    VCFormSelectSearch, 
} from '@vuecs/forms';
import type { FormOption } from '@vuecs/forms';
import {
    type Component,
    type PropType,
    computed,
    reactive,
    toRef,
    watch,
} from 'vue';
import {
    defineComponent,
    markRaw,
    ref,
} from 'vue';
import {
    type QueryGeneAlterationCriteria,
    type QueryGeneAlterationVariantCriteria,
    QueryMutationType,
    buildQueryGeneAlterationCriteriaLabel,
} from '../../domains';
import MSearchCNVForm from './search/MSearchCNVForm.vue';
import MSearchFusionForm from './search/MSearchFusionForm.vue';
import MSearchSNVForm from './search/MSearchSNVForm.vue';

export default defineComponent({
    components: {
        DCollectionTransform,
        VCFormSelectSearch,
        DCodeSystem,
        VCFormSelect,
        VCButton,
        VCFormCheckbox,
        VCFormGroup,
    },
    props: {
        entity: {
            type: Object as PropType<FormTabInput<QueryGeneAlterationCriteria>>,
            required: true,
        },
    },
    emits: ['saved'],
    setup(props, { emit }) {
        const entity = toRef(props, 'entity');
        const form = reactive<Partial<QueryGeneAlterationCriteria<string>>>({
            gene: '',
            supporting: false,
            wildtype: false,
        });

        const mutationType = ref<null | `${QueryMutationType}`>(null);
        const mutationData = ref<null | QueryGeneAlterationVariantCriteria>(null);

        const mutationOptions : FormOption[] = [
            { value: QueryMutationType.CNV, label: 'CNV' },
            { value: QueryMutationType.SNV, label: 'SNV' },
            { value: QueryMutationType.FUSION, label: 'Fusion' },
        ];

        const comp = ref<Component | null>(null);
        const changeMutationType = (type: `${QueryMutationType}` | null) => {
            switch (type) {
                case QueryMutationType.CNV: {
                    comp.value = markRaw(MSearchCNVForm);

                    mutationData.value = { type: QueryMutationType.CNV };
                    mutationType.value = QueryMutationType.CNV;

                    break;
                }
                case QueryMutationType.SNV: {
                    comp.value = markRaw(MSearchSNVForm);

                    mutationData.value = { type: QueryMutationType.SNV };
                    mutationType.value = QueryMutationType.SNV;

                    break;
                }
                case QueryMutationType.FUSION: {
                    comp.value = markRaw(MSearchFusionForm);

                    mutationData.value = { type: QueryMutationType.FUSION };
                    mutationType.value = QueryMutationType.FUSION;

                    break;
                }

                default: {
                    comp.value = null;
                    mutationData.value = null;
                    mutationType.value = null;

                    break;
                }
            }
        };

        // The reworked VCFormSelect emits update:modelValue only (no
        // change event with a native target), so the type switch is
        // driven through the model setter.
        const mutationTypeModel = computed({
            get: () => mutationType.value ?? undefined,
            set: (value: `${QueryMutationType}` | undefined) => {
                changeMutationType(value ?? null);
            },
        });

        const isEditing = computed(() => props.entity.data !== null);
        const init = () => {
            if (
                props.entity.data &&
                props.entity.data.alteration &&
                props.entity.data.alteration.type
            ) {
                changeMutationType(props.entity.data.alteration.type);

                mutationData.value = {
                    ...(mutationData.value || {}),
                    ...props.entity.data.alteration,
                };
            } else {
                changeMutationType(null);
            }

            if (
                props.entity.data &&
                props.entity.data.gene
            ) {
                form.gene = `${props.entity.data.gene.code}+++${props.entity.data.gene.display}`;
            } else {
                form.gene = '';
            }

            if (
                props.entity.data &&
                typeof props.entity.data.supporting !== 'undefined'
            ) {
                form.supporting = props.entity.data.supporting;
            } else {
                form.supporting = false;
            }

            if (
                props.entity.data &&
                typeof props.entity.data.wildtype !== 'undefined'
            ) {
                form.wildtype = props.entity.data.wildtype;
            } else {
                form.wildtype = false;
            }
        };

        init();

        watch(entity, () => {
            init();
        }, { deep: true });

        const submit = () => {
            if (form.gene) {
                const [code, display] = form.gene.split('+++');

                const data : QueryGeneAlterationCriteria = {
                    gene: { code, display },
                    supporting: form.supporting,
                    wildtype: form.wildtype,
                };

                if (mutationData.value) {
                    data.alteration = { ...mutationData.value };
                }

                emit('saved', {
                    ...props.entity,
                    data,
                    label: buildQueryGeneAlterationCriteriaLabel(data),
                });
            } else {
                emit('saved', props.entity);
            }
        };

        const handleVariantChanged = (data: QueryGeneAlterationVariantCriteria | null) => {
            mutationData.value = data;
        };

        const transformConcepts = (
            concept: CodeSystemConcept,
        ) => {
            const option : FormOption = {
                value: `${concept.code}+++${concept.display}`,
                label: concept.display,
            };

            return option;
        };

        return {
            form,

            comp,

            mutationType,
            mutationTypeModel,
            mutationOptions,

            handleVariantChanged,

            isEditing,
            transformConcepts,

            submit,
        };
    },
});
</script>
<template>
    <div class="flex flex-col gap-2">
        <VCFormGroup>
            <template #label>
                Gen
            </template>
            <template #default>
                <DCodeSystem
                    :code="'https://www.genenames.org/'"
                    :lazy-load="true"
                >
                    <template #default="{ data }">
                        <DCollectionTransform
                            :items="data.concepts"
                            :transform="transformConcepts"
                        >
                            <template #default="options">
                                <VCFormSelectSearch
                                    v-model="form.gene"
                                    :options="options"
                                    placeholder="HGNC"
                                />
                            </template>
                        </DCollectionTransform>
                    </template>
                    <template #loading>
                        <VCFormSelectSearch
                            :options="[]"
                            :disabled="true"
                            placeholder="HGNC"
                        />
                    </template>
                </DCodeSystem>
            </template>
        </VCFormGroup>
        <VCFormGroup>
            <template #label>
                Mutationsart
            </template>
            <template #default>
                <VCFormSelect
                    v-model="mutationTypeModel"
                    :options="mutationOptions"
                />
            </template>
        </VCFormGroup>
        <template v-if="comp && mutationType">
            <component
                :is="comp"
                :entity="entity.data?.alteration"
                @updated="handleVariantChanged"
            />
        </template>
        <div class="flex flex-row gap-2">
            <div>
                <VCFormCheckbox
                    v-model="form.supporting"
                    :group-class="'inline-flex items-center gap-2'"
                    :label="true"
                    :label-content="'Stützend?'"
                />
            </div>
            <div>
                <VCFormCheckbox
                    v-model="form.wildtype"
                    :group-class="'inline-flex items-center gap-2'"
                    :label="true"
                    :label-content="'Wildtyp?'"
                />
            </div>
        </div>
        <div>
            <VCButton
                type="button"
                color="neutral"
                variant="soft"
                size="xs"
                @click.prevent="submit"
            >
                Speichern
            </VCButton>
        </div>
    </div>
</template>

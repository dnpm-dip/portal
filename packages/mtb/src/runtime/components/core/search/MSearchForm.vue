<!--
  - Copyright (c) 2024.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->

<script lang="ts">
import type { Coding, ValueSetCoding } from '@dnpm-dip/http-kit';
import type { FormTabInput } from '@dnpm-dip/vue';
import {
    LogicalOperator,
    QueryRequestMode,
} from '@dnpm-dip/http-kit';
import {
    DCollectionTransform,
    DFormTabGroups,
    DLoadingModal,
    DValueSet,
    useQueryFilterStore,
} from '@dnpm-dip/vue';
import { VCButton } from '@vuecs/button';
import {
    VCFormCheckbox,
    VCFormGroup,
    VCFormSelect,
    VCFormSelectSearch,
} from '@vuecs/forms';
import type { FormOption } from '@vuecs/forms';
import { VCIcon } from '@vuecs/icon';
import {
    type PropType,
    computed,
    reactive,
    toRef,
    watch,
} from 'vue';
import { defineComponent, ref } from 'vue';
import { injectHTTPClient } from '../../../core/http-client';
import {
    type QueryCriteria,
    type QueryGeneAlterationCriteria,
    type QueryMedicationCriteria,
    type QuerySession,
    buildQueryGeneAlterationCriteriaLabel,
} from '../../../domains';
import MMutationTabGroup from '../MMutationTabGroup.vue';
import MSearchMedicationForm from './MSearchMedicationForm.vue';

export default defineComponent({
    components: {
        MSearchMedicationForm,
        MMutationTabGroup,
        DFormTabGroups,
        DValueSet,
        VCButton,
        VCFormCheckbox,
        VCFormGroup,
        VCFormSelect,
        VCFormSelectSearch,
        VCIcon,
        DLoadingModal,
        DCollectionTransform,
    },
    props: {
        criteria: { type: Object as PropType<QueryCriteria | null> },
        queryId: { type: String },
        queryMode: { type: String as PropType<QueryRequestMode> },
    },
    emits: [
        'failed',

        'created',
        'updated',

        'save',
    ],
    async setup(props, { emit, expose }) {
        const filterStore = useQueryFilterStore();
        const apiClient = injectHTTPClient();

        const mode = ref<QueryRequestMode>(QueryRequestMode.FEDERATED);
        const modeOptions : FormOption[] = [
            { value: QueryRequestMode.LOCAL, label: 'Lokal: eigener Standort' },
            { value: QueryRequestMode.FEDERATED, label: 'Föderiert: alle Standorte' },
        ];

        const busy = ref(false);
        const criteria = toRef(props, 'criteria');

        const expanded = reactive({
            alteration: false,
            diagnosis: false,
            medication: false,
            response: false,
            mode: false,
        });

        const toggleExpanded = (name: keyof typeof expanded) => {
            expanded[name] = !expanded[name];
        };

        const mutations = ref<FormTabInput<QueryGeneAlterationCriteria>[]>([]);
        const mutationsInCombination = ref(false);

        const diagnoses = ref<string[]>([]);
        const tumorMorphologies = ref<string[]>([]);

        const medicationDrugs = ref<Coding[]>([]);
        const medicationUsage = ref<string[]>([]);
        const medicationInCombination = ref(false);

        const responses = ref<string[]>([]);

        const reset = async () => {
            if (busy.value) {
                return;
            }

            busy.value = true;

            if (props.queryMode) {
                mode.value = props.queryMode === QueryRequestMode.CUSTOM ?
                    QueryRequestMode.FEDERATED :
                    props.queryMode;
            }

            diagnoses.value = [];
            tumorMorphologies.value = [];
            medicationDrugs.value = [];
            medicationUsage.value = [];
            medicationInCombination.value = false;
            responses.value = [];
            mutations.value = [];

            if (criteria.value) {
                if (criteria.value.tumorEntities) {
                    diagnoses.value = criteria.value.tumorEntities.map((item) => item.code);
                }

                if (criteria.value.tumorMorphologies) {
                    tumorMorphologies.value = criteria.value.tumorMorphologies.map((item) => item.code);
                }

                if (criteria.value.medication) {
                    if (criteria.value.medication.items) {
                        medicationDrugs.value = criteria.value.medication.items;
                    }

                    if (criteria.value.medication.usage) {
                        medicationUsage.value = criteria.value.medication.usage.map((e) => e.code);
                    }

                    if (criteria.value.medication.operator) {
                        medicationInCombination.value = criteria.value.medication.operator === LogicalOperator.AND;
                    }
                }

                if (criteria.value.responses) {
                    responses.value = criteria.value.responses.map((item) => item.code);
                }

                if (
                    criteria.value &&
                    criteria.value.geneAlterations &&
                    criteria.value.geneAlterations.items &&
                    criteria.value.geneAlterations.items.length > 0
                ) {
                    mutations.value = criteria.value.geneAlterations.items.map((item) => ({
                        data: item,
                        label: buildQueryGeneAlterationCriteriaLabel(item),
                    }));

                    if (criteria.value.geneAlterations.operator) {
                        mutationsInCombination.value = criteria.value.geneAlterations.operator === LogicalOperator.AND;
                    }
                }
            }

            busy.value = false;
        };

        watch(criteria, (newVal, oldVal) => {
            if (newVal === oldVal) {
                return;
            }

            reset();
        });

        const buildCriteria = () : QueryCriteria => {
            const payload : QueryCriteria = {};

            if (
                diagnoses.value &&
                diagnoses.value.length > 0
            ) {
                payload.tumorEntities = diagnoses.value.map((code) => ({ code }));
            }

            if (
                tumorMorphologies.value &&
                tumorMorphologies.value.length > 0
            ) {
                payload.tumorMorphologies = tumorMorphologies.value.map((code) => ({ code }));
            }

            const payloadMedication : QueryMedicationCriteria = {};

            if (
                medicationDrugs.value &&
                medicationDrugs.value.length > 0
            ) {
                payloadMedication.items = medicationDrugs.value;
            }

            if (
                medicationUsage.value &&
                medicationUsage.value.length > 0
            ) {
                payloadMedication.usage = medicationUsage.value.map((item) => ({ code: item }));
            }

            if (medicationInCombination.value) {
                payloadMedication.operator = LogicalOperator.AND;
            } else {
                payloadMedication.operator = LogicalOperator.OR;
            }

            if (payloadMedication.items) {
                payload.medication = payloadMedication;
            }

            if (
                responses.value &&
                responses.value.length > 0
            ) {
                payload.responses = responses.value.map((code) => ({ code }));
            }

            if (
                mutations.value &&
                mutations.value.length > 0
            ) {
                const mutationItems = mutations.value.map(
                    (item) => item.data,
                ).filter((item): item is QueryGeneAlterationCriteria<Coding> => item != null);

                if (mutationItems.length > 0) {
                    payload.geneAlterations = {
                        items: mutationItems,
                        operator: mutationsInCombination.value ?
                            LogicalOperator.AND :
                            LogicalOperator.OR,
                    };
                }
            }

            return payload;
        };

        expose({ reset });

        Promise.resolve()
            .then(() => reset());

        const save = () => {
            emit('save', buildCriteria());
        };

        const hasCriteria = computed(() => Object.keys(buildCriteria()).length > 0);
        const allLocalPatients = computed(() => !hasCriteria.value && !props.queryId && mode.value === QueryRequestMode.LOCAL);
        const canSubmit = computed(() => hasCriteria.value || allLocalPatients.value);

        const submit = async () => {
            if (busy.value || !canSubmit.value) {
                return;
            }

            busy.value = true;
            // await new Promise((resolve) => setTimeout(resolve, 10_000));

            try {
                const payload = buildCriteria();

                filterStore.reset();
                filterStore.resetActive();

                let query : QuerySession;

                if (props.queryId) {
                    query = await apiClient.query.update(props.queryId, {
                        criteria: payload,
                        mode: { code: mode.value },
                    });

                    emit('updated', query);
                } else {
                    query = await apiClient.query.submit({
                        ...(hasCriteria.value ? { criteria: payload } : {}),
                        mode: { code: mode.value },
                    });

                    emit('created', query);
                }
            } catch (e) {
                if (Error.isError(e)) {
                    emit('failed', e);
                }
            } finally {
                busy.value = false;
            }
        };

        const transformCodings = (coding: ValueSetCoding) => ({
            value: coding.code,
            label: coding.display ? `${coding.code}: ${coding.display}` : coding.code,
        });

        const handleMedicationUpdated = ({
            drugs,
            usage,
            combination,
        }: {
            drugs: Coding[];
            usage: string[];
            combination: boolean
        }) => {
            medicationDrugs.value = drugs;
            medicationUsage.value = usage;
            medicationInCombination.value = combination;
        };

        return {
            mutations,
            mutationsInCombination,

            diagnoses,
            tumorMorphologies,
            responses,

            mode,
            modeOptions,

            medicationDrugs,
            medicationUsage,
            medicationInCombination,

            busy,
            hasCriteria,
            allLocalPatients,
            canSubmit,

            expanded,
            toggleExpanded,

            save,
            submit,

            handleMedicationUpdated,

            transformCodings,
        };
    },
});
</script>
<template>
    <div>
        <form>
            <div class="mb-3">
                <div class="flex flex-row items-center">
                    <div>
                        <h6 class="mb-0">
                            <VCIcon name="fa6-solid:notes-medical" /> Diagnose
                        </h6>
                    </div>
                    <div class="ms-auto">
                        <VCButton
                            type="button"
                            color="neutral"
                            size="xs"
                            @click.prevent="toggleExpanded('diagnosis')"
                        >
                            <VCIcon :name="expanded.diagnosis ? 'fa6-solid:chevron-up' : 'fa6-solid:chevron-down'" />
                        </VCButton>
                    </div>
                </div>
                <div
                    v-show="expanded.diagnosis"
                    class="flex flex-wrap -mx-2 mt-2"
                >
                    <div class="flex-1 basis-0 px-2">
                        <VCFormGroup>
                            <template #default>
                                <DValueSet
                                    :code="'http://fhir.de/CodeSystem/bfarm/icd-10-gm'"
                                    :filter="['is-a-category']"
                                    :lazy-load="true"
                                >
                                    <template #default="{ data }">
                                        <DCollectionTransform
                                            :items="data.codings || []"
                                            :transform="transformCodings"
                                        >
                                            <template #default="options">
                                                <VCFormSelectSearch
                                                    v-model="diagnoses"
                                                    :options="options"
                                                    :close-on-select="true"
                                                    placeholder="ICD-10"
                                                />
                                            </template>
                                        </DCollectionTransform>
                                    </template>
                                    <template #loading>
                                        <VCFormSelectSearch
                                            :options="[]"
                                            :disabled="true"
                                            placeholder="ICD-10"
                                        />
                                    </template>
                                </DValueSet>
                            </template>
                        </VCFormGroup>
                    </div>
                    <div class="flex-1 basis-0 px-2">
                        <VCFormGroup>
                            <template #default>
                                <DValueSet
                                    :code="'urn:oid:2.16.840.1.113883.6.43.1'"
                                    :lazy-load="true"
                                    :filter="['morphology', 'is-a-category']"
                                >
                                    <template #default="{ data }">
                                        <DCollectionTransform
                                            :items="data.codings || []"
                                            :transform="transformCodings"
                                        >
                                            <template #default="options">
                                                <VCFormSelectSearch
                                                    v-model="tumorMorphologies"
                                                    :options="options"
                                                    :close-on-select="true"
                                                    placeholder="Tumormorphologie oder ICD-0-3-M"
                                                />
                                            </template>
                                        </DCollectionTransform>
                                    </template>
                                    <template #loading>
                                        <VCFormSelectSearch
                                            :options="[]"
                                            :disabled="true"
                                            placeholder="Tumormorphologie oder ICD-0-3-M"
                                        />
                                    </template>
                                </DValueSet>
                            </template>
                        </VCFormGroup>
                    </div>
                </div>
            </div>

            <hr>


            <div>
                <div class="flex flex-row items-center">
                    <div>
                        <h6 class="mb-0">
                            <VCIcon name="fa6-solid:dna" /> Alteration
                        </h6>
                    </div>
                    <div class="ms-auto">
                        <VCButton
                            type="button"
                            color="neutral"
                            size="xs"
                            @click.prevent="toggleExpanded('alteration')"
                        >
                            <VCIcon :name="expanded.alteration ? 'fa6-solid:chevron-up' : 'fa6-solid:chevron-down'" />
                        </VCButton>
                    </div>
                </div>
                <div
                    v-show="expanded.alteration"
                    class="mt-2"
                >
                    <DFormTabGroups
                        v-model="mutations"
                        :min-items="1"
                        :max-items="6"
                    >
                        <template #default="props">
                            <MMutationTabGroup
                                :entity="props.data"
                                @saved="props.saved"
                            />
                        </template>
                    </DFormTabGroups>

                    <VCFormCheckbox
                        v-model="mutationsInCombination"
                        :group-class="'inline-flex items-center gap-2'"
                        :label="true"
                        :label-content="'In Kombination?'"
                    />
                </div>
            </div>

            <hr>

            <div>
                <div class="flex flex-row items-center">
                    <div>
                        <h6 class="mb-0">
                            <VCIcon name="fa6-solid:pills" /> Medikation
                        </h6>
                    </div>
                    <div class="ms-auto">
                        <VCButton
                            type="button"
                            color="neutral"
                            size="xs"
                            @click.prevent="toggleExpanded('medication')"
                        >
                            <VCIcon :name="expanded.medication ? 'fa6-solid:chevron-up' : 'fa6-solid:chevron-down'" />
                        </VCButton>
                    </div>
                </div>
                <div
                    v-show="expanded.medication"
                    class="mt-2"
                >
                    <MSearchMedicationForm
                        :usage="medicationUsage"
                        :drugs="medicationDrugs"
                        :combination="medicationInCombination"
                        @updated="handleMedicationUpdated"
                    />
                </div>
            </div>

            <hr>

            <div class="mb-3">
                <div class="flex flex-row items-center">
                    <div>
                        <h6 class="mb-0">
                            <VCIcon name="fa6-solid:chart-line" /> Response
                        </h6>
                    </div>
                    <div class="ms-auto">
                        <VCButton
                            type="button"
                            color="neutral"
                            size="xs"
                            @click.prevent="toggleExpanded('response')"
                        >
                            <VCIcon :name="expanded.response ? 'fa6-solid:chevron-up' : 'fa6-solid:chevron-down'" />
                        </VCButton>
                    </div>
                </div>
                <div
                    v-show="expanded.response"
                    class="flex flex-wrap -mx-2 mt-2"
                >
                    <div class="flex-1 basis-0 px-2">
                        <VCFormGroup>
                            <template #default>
                                <DValueSet
                                    :code="'RECIST'"
                                    :lazy-load="true"
                                >
                                    <template #default="{ data }">
                                        <DCollectionTransform
                                            :items="data.codings || []"
                                            :transform="transformCodings"
                                        >
                                            <template #default="options">
                                                <VCFormSelectSearch
                                                    v-model="responses"
                                                    :options="options"
                                                    :close-on-select="true"
                                                    placeholder="RECIST/RANO"
                                                />
                                            </template>
                                        </DCollectionTransform>
                                    </template>
                                    <template #loading>
                                        <VCFormSelectSearch
                                            :options="[]"
                                            :disabled="true"
                                            placeholder="RECIST/RANO"
                                        />
                                    </template>
                                </DValueSet>
                            </template>
                        </VCFormGroup>
                    </div>
                </div>
            </div>

            <hr>

            <div>
                <div class="flex flex-row items-center">
                    <div>
                        <h6 class="mb-0">
                            <VCIcon name="fa6-solid:filter" /> Suchmodus
                        </h6>
                    </div>
                    <div class="ms-auto">
                        <VCButton
                            type="button"
                            color="neutral"
                            size="xs"
                            @click.prevent="toggleExpanded('mode')"
                        >
                            <VCIcon :name="expanded.mode ? 'fa6-solid:chevron-up' : 'fa6-solid:chevron-down'" />
                        </VCButton>
                    </div>
                </div>
                <div
                    v-show="expanded.mode"
                    class="mt-2"
                >
                    <VCFormSelect
                        v-model="mode"
                        :options="modeOptions"
                        :option-default="false"
                    />
                </div>
                <p
                    v-if="allLocalPatients"
                    class="mb-0 mt-2 text-sm text-fg-muted"
                >
                    Ohne Suchkriterien umfasst die lokale Abfrage alle Patienten des eigenen Standorts;
                    danach lässt sich das Ergebnis z.&nbsp;B. nach Kohorte filtern.
                </p>
            </div>

            <div
                class="sticky bottom-0 z-10 mt-4 flex flex-wrap items-center justify-end gap-2
                       border-t border-border bg-bg/85 py-3 backdrop-blur"
            >
                <VCButton
                    :disabled="busy"
                    type="button"
                    color="neutral"
                    variant="soft"
                    title="Suchkriterien als gespeicherte Anfrage ablegen"
                    @click.prevent="save()"
                >
                    <VCIcon name="fa6-solid:floppy-disk" />
                    Speichern
                </VCButton>

                <VCButton
                    type="button"
                    color="primary"
                    class="min-w-36"
                    :disabled="!canSubmit"
                    :loading="busy"
                    @click.prevent="submit()"
                >
                    <VCIcon
                        name="fa6-solid:magnifying-glass"
                        class="me-1"
                    /> Suchen
                </VCButton>
            </div>
        </form>
        <DLoadingModal :display="busy" />
    </div>
</template>

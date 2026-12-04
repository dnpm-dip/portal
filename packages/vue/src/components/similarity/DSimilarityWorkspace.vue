<script setup lang="ts">
import type { ISimilarityAPI, Row, UseCase } from '@dnpm-dip/http-kit';
import {
    computed,
    onMounted,
    ref,
    watch,
} from 'vue';
import { effectiveProfile, similarityJsonEqual } from '@dnpm-dip/kit';
import { useSimilarityWorkspaceStore } from '../../stores/similarity-workspace';
import DSimilarityMetricPicker from './DSimilarityMetricPicker.vue';
import DSimilarityIndexStrip from './DSimilarityIndexStrip.vue';
import DSimilarityPresetPicker from './DSimilarityPresetPicker.vue';
import DSimilarityParameterPanel from './DSimilarityParameterPanel.vue';
import DSimilarityRadar from './DSimilarityRadar.vue';
import DSimilarityShareBar from './DSimilarityShareBar.vue';
import DSimilarityStatusBar from './DSimilarityStatusBar.vue';
import DSimilarityResultList from './DSimilarityResultList.vue';
import DSimilarityCompare from './DSimilarityCompare.vue';

const props = defineProps<{
    api: ISimilarityAPI,
    useCase: UseCase | Lowercase<UseCase>,
    patientId: string
}>();
const store = useSimilarityWorkspaceStore();
const comparison = ref<Row | null>(null);

onMounted(() => {
    void store.load(props.api, props.useCase, props.patientId);
});
watch(() => [props.api, props.useCase, props.patientId] as const, () => {
    comparison.value = null; void store.load(props.api, props.useCase, props.patientId);
});
watch(() => store.profile?.metric, () => {
    comparison.value = null;
});

const baseline = computed(() => {
    if (!store.descriptor || !store.view || !store.profile || !store.config) {
        return null;
    }

    return effectiveProfile(
        store.descriptor,
        store.profile.preset,
        { limit: store.profile.limit, minLabel: store.profile.minLabel },
        store.view.presetFeatureStates,
        store.config.filters,
    );
});
const customised = computed(() => {
    if (!baseline.value || !store.profile) {
        return false;
    }

    return !similarityJsonEqual(baseline.value.parameters, store.profile.parameters) ||
        !similarityJsonEqual(baseline.value.featureStates, store.profile.featureStates);
});
async function changeLimit(event: Event) {
    const input = event.target as HTMLInputElement;

    await store.setLimit(Number(input.value));
    input.value = String(store.limit);
}
const features = computed(() => store.result?.queryFeatures ?? store.view?.queryFeatures ?? []);
</script>
<template>
    <main
        class="space-y-4"
        aria-label="Ähnliche Patienten"
    >
        <header>
            <h1 class="text-2xl font-bold">
                Ähnliche Patienten
            </h1>
        </header>
        <template v-if="store.config && store.profile && store.descriptor && store.view">
            <DSimilarityMetricPicker
                :metrics="store.config.metrics"
                :value="store.profile.metric"
                @update:value="store.setMetric"
            />
            <section class="entity-card p-4">
                <slot
                    name="patient"
                    :summary="store.view.patient"
                >
                    –
                </slot>
            </section>
            <DSimilarityIndexStrip
                :descriptor="store.descriptor"
                :features="features"
                :states="store.profile.featureStates"
                @update:state="store.setFeatureState"
            />
            <DSimilarityPresetPicker
                :descriptor="store.descriptor"
                :value="store.profile.preset"
                :customised="customised"
                @update:value="store.setPreset"
            />
            <div
                class="grid gap-4"
                :class="{ 'lg:grid-cols-[1fr_16rem]': store.descriptor.aggregation.kind === 'WEIGHTED_SUM' &&
                    store.descriptor.modalities.length >= 3 }"
            >
                <DSimilarityParameterPanel
                    :descriptor="store.descriptor"
                    :parameters="store.profile.parameters"
                    :filters="store.config.filters"
                    :filter-constraints="store.config.filterConstraints"
                    :query-assessable="store.result?.queryAssessable ?? store.view.queryAssessable"
                    @update:parameter="store.setParameter"
                />
                <DSimilarityRadar
                    :descriptor="store.descriptor"
                    :parameters="store.profile.parameters"
                    :preset="baseline?.parameters"
                    @update:parameter="store.setParameter"
                />
            </div>
            <DSimilarityShareBar
                :descriptor="store.descriptor"
                :parameters="store.profile.parameters"
            />
            <div class="flex flex-wrap gap-4">
                <label class="text-sm">Mindestübereinstimmung <select
                    :value="store.minLabel"
                    class="rounded border border-border bg-bg p-1"
                    @change="store.setMinLabel(($event.target as HTMLSelectElement).value)"
                ><option
                    v-for="label in store.descriptor.labels"
                    :key="label.id"
                    :value="label.id"
                >{{ label.symbol }} {{ label.text }}</option></select></label>
                <label class="text-sm">Anzahl <input
                    type="number"
                    :value="store.limit"
                    min="1"
                    :max="store.config.limits.maxLimit"
                    class="rounded border border-border bg-bg p-1"
                    @change="changeLimit"
                ></label>
            </div>
            <p
                v-if="store.result?.labelLegend ?? store.view.labelLegend"
                class="text-sm text-fg-muted"
            >
                {{ store.result?.labelLegend ?? store.view.labelLegend }}
            </p>
            <slot
                v-if="store.result"
                name="overview"
                :overview="store.result.overview"
                :counts="store.result.counts"
            />
            <DSimilarityResultList
                v-if="store.result"
                :descriptor="store.descriptor"
                :rows="store.result.results"
                @compare="comparison = $event"
            >
                <template #summary="scope">
                    <slot
                        name="summary"
                        v-bind="scope"
                    >
                        –
                    </slot>
                </template>
            </DSimilarityResultList>
            <DSimilarityCompare
                v-if="comparison"
                :row="comparison"
                :patient="store.view.patient"
                :descriptor="store.descriptor"
                @close="comparison = null"
            >
                <template #patient="scope">
                    <slot
                        name="patient"
                        v-bind="scope"
                    >
                        –
                    </slot>
                </template>
                <template #summary="scope">
                    <slot
                        name="summary"
                        v-bind="scope"
                    >
                        –
                    </slot>
                </template>
            </DSimilarityCompare>
        </template>
        <DSimilarityStatusBar
            :counts="store.result?.counts"
            :descriptor="store.descriptor ?? undefined"
            :warnings="store.result?.warnings ?? store.view?.warnings ?? []"
            :reason="store.requeryReason"
            :status="store.status"
            :message="store.message"
        />
    </main>
</template>

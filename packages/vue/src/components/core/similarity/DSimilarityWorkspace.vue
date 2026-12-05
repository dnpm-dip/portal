<script setup lang="ts">
import { VCButton } from '@vuecs/button';
import { VCAlert } from '@vuecs/elements';
import { VCIcon } from '@vuecs/icon';
import type { ISimilarityAPI, UseCase } from '@dnpm-dip/http-kit';
import {
    computed,
    nextTick,
    onMounted,
    onUnmounted,
    ref,
    watch,
} from 'vue';
import { effectiveProfile, jsonEqual as similarityJsonEqual } from '@dnpm-dip/kit';
import { useSimilarityWorkspaceStore } from '../../../stores/similarity-workspace';
import DSimilarityMetricPicker from './DSimilarityMetricPicker.vue';
import DSimilarityIndexStrip from './DSimilarityIndexStrip.vue';
import DSimilarityPresetPicker from './DSimilarityPresetPicker.vue';
import DSimilarityParameterPanel from './DSimilarityParameterPanel.vue';
import DSimilarityRadar from './DSimilarityRadar.vue';
import DSimilarityShareBar from './DSimilarityShareBar.vue';
import DSimilarityStatusBar from './DSimilarityStatusBar.vue';
import DSimilarityResultList from './DSimilarityResultList.vue';
import DSimilarityCompare from './DSimilarityCompare.vue';
import type { SimilarityWorkspaceSlots } from './types';
import { VCFormInput, VCFormSelect } from '@vuecs/forms';

defineSlots<SimilarityWorkspaceSlots>();

const props = defineProps<{
    api : ISimilarityAPI,
    useCase : UseCase | Lowercase<UseCase>,
    patientId : string,
}>();
const store = useSimilarityWorkspaceStore();
const results = ref<InstanceType<typeof DSimilarityResultList>>();
const statusBar = ref<InstanceType<typeof DSimilarityStatusBar>>();
const wide = ref(false);
const details = ref<HTMLDetailsElement>();
function closeDetails(event : Event) {
    if (!(details.value?.open && (event instanceof KeyboardEvent || !details.value.contains(event.target as Node)))) {
        return;
    }

    details.value.open = false;
    details.value.querySelector('summary')?.focus({ preventScroll: true });
}
function escapeDetails(event : KeyboardEvent) {
    if (event.key === 'Escape') {
        closeDetails(event);
    }
}
let media : MediaQueryList | undefined;
function resize() {
    wide.value = media?.matches ?? false;
}
onMounted(() => {
    document.addEventListener('pointerdown', closeDetails);
    document.addEventListener('keydown', escapeDetails);
    media = window.matchMedia('(min-width: 1280px)');
    resize();
    media.addEventListener('change', resize);
});
onUnmounted(() => {
    document.removeEventListener('pointerdown', closeDetails);
    document.removeEventListener('keydown', escapeDetails);
    media?.removeEventListener('change', resize);
    store.clearResult();
});

onMounted(() => {
    void store.load(props.api, props.useCase, props.patientId);
});
watch(() => [props.api, props.useCase, props.patientId] as const, () => {
    store.closeComparison();
    void store.load(props.api, props.useCase, props.patientId);
});

async function requery() {
    store.closeComparison();
    await store.apply();
    await nextTick();
    results.value?.$el.focus({ preventScroll: true });
    statusBar.value?.$el.scrollIntoView({ block: 'nearest' });
}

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
const limitInput = ref(String(store.limit));

watch(() => store.limit, (value) => {
    limitInput.value = String(value);
});

async function changeLimit(event : Event) {
    const input = event.target as HTMLInputElement;

    await store.setLimit(Number(input.value));
    limitInput.value = String(store.limit);
    input.value = limitInput.value;
}
const selectedPreset = computed(() => store.descriptor?.presets.find((p) => p.id === store.profile?.preset));
const sortSentence = computed(() => selectedPreset.value?.sortMode === 'LABEL' ?
    'Sortiert nach Einstufung, innerhalb einer Stufe nach der Gewichtung links.' :
    'Sortiert nach der Gewichtung links. Die Einstufung folgt festen Regeln und ändert sich mit der Gewichtung nicht.');
const features = computed(() => store.result?.queryFeatures ?? store.view?.queryFeatures ?? []);
</script>
<template>
    <div class="space-y-2">
        <template v-if="store.config && store.profile && store.descriptor && store.view">
            <div class="grid min-w-0 gap-4 xl:grid-cols-[24rem_minmax(0,1fr)] xl:items-start">
                <details
                    class="min-w-0 space-y-2 xl:sticky xl:top-20 xl:max-h-[calc(100vh-6rem)] xl:overflow-y-auto [&>summary]:xl:hidden"
                    :open="wide"
                >
                    <summary class="cursor-pointer font-semibold">
                        Profil anpassen
                    </summary>
                    <h2 class="section-label">
                        Einstellungen
                    </h2>
                    <DSimilarityMetricPicker
                        :metrics="store.config.metrics"
                        :value="store.profile.metric"
                        @update:value="store.setMetric"
                    />
                    <DSimilarityPresetPicker
                        :descriptor="store.descriptor"
                        :value="store.profile.preset"
                        :customised="customised"
                        :parameters-customised="!!baseline && !similarityJsonEqual(baseline.parameters, store.profile.parameters)"
                        @update:value="store.setPreset"
                    />
                    <div
                        class="space-y-2"
                    >
                        <DSimilarityParameterPanel
                            :descriptor="store.descriptor"
                            :parameters="store.profile.parameters"
                            :preset="baseline?.parameters"
                            :filters="store.config.filters"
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
                </details>
                <div class="min-w-0 space-y-1">
                    <section
                        class="entity-card flex min-w-0 items-center gap-2 px-2 py-1.5"
                        aria-label="Indexpatient"
                    >
                        <div class="min-w-0 flex-1">
                            <slot
                                name="summary"
                                :summary="store.view.patient"
                                variant="compact"
                            >
                                –
                            </slot>
                        </div>
                        <details
                            ref="details"
                            class="shrink-0"
                        >
                            <summary class="cursor-pointer">
                                Details
                            </summary>
                            <div class="entity-card absolute right-4 z-10 max-w-[min(40rem,90vw)] bg-bg p-3">
                                <slot
                                    name="summary"
                                    :summary="store.view.patient"
                                    variant="full"
                                >
                                    –
                                </slot>
                            </div>
                        </details>
                    </section>
                    <DSimilarityIndexStrip
                        :descriptor="store.descriptor"
                        :features="features"
                        :states="store.profile.featureStates"
                        @update:state="store.setFeatureState"
                    />
                    <h2 class="section-label">
                        Ähnliche Patienten
                    </h2>
                    <DSimilarityStatusBar
                        ref="statusBar"
                        :filters="store.config?.filters"
                        :parameters="store.profile?.parameters"
                        :counts="store.result?.counts"
                        :descriptor="store.descriptor"
                        :reason="store.requeryReason"
                        :status="store.status"
                        :message="store.status === 'error' ? '' : store.message"
                    >
                        <div class="flex flex-wrap items-center gap-2">
                            <label class="text-sm">
                                Mindestübereinstimmung
                                <VCFormSelect
                                    :model-value="store.minLabel"
                                    :options="store.descriptor.labels.map(label => ({ value: label.id, label: `${label.symbol} ${label.text}` }))"
                                    :disabled="store.status === 'loading'"
                                    @update:model-value="store.setMinLabel(String($event))"
                                />
                            </label>
                            <label class="text-sm">
                                Anzahl
                                <VCFormInput
                                    v-model="limitInput"
                                    type="number"
                                    :disabled="store.status === 'loading'"
                                    min="1"
                                    :max="store.config.limits.maxLimit"
                                    @change="changeLimit"
                                />
                            </label>
                        </div>
                    </DSimilarityStatusBar>
                    <slot
                        v-if="store.result"
                        name="overview"
                        :overview="store.result.overview"
                        :counts="store.result.counts"
                        variant="compact"
                    />
                    <div class="text-[0.6875rem] leading-[0.875rem] text-fg-muted">
                        <p v-if="store.result?.labelLegend ?? store.view.labelLegend">
                            So wird eingestuft: {{ store.result?.labelLegend ?? store.view.labelLegend }}
                        </p>
                        <p>{{ sortSentence }}</p>
                    </div>
                    <VCAlert
                        v-if="store.status === 'error'"
                        :title="store.errorTitle"
                    >
                        <p>{{ store.message }}</p><VCButton
                            color="neutral"
                            variant="soft"
                            @click="requery"
                        >
                            Erneut suchen
                        </VCButton>
                    </VCAlert>
                    <ul
                        v-if="(store.result?.warnings ?? store.view.warnings).length"
                        aria-label="Hinweise zur Suche"
                        class="text-xs text-fg-muted"
                    >
                        <li
                            v-for="warning in (store.result?.warnings ?? store.view.warnings)"
                            :key="warning.code"
                        >
                            <VCIcon name="fa6-solid:triangle-exclamation" /> {{ warning.text }} {{ warning.items.join(' · ') }}
                        </li>
                    </ul>
                    <DSimilarityResultList
                        v-if="store.result || store.status === 'loading'"
                        ref="results"
                        :loading="store.status === 'loading'"
                        :sort-mode="store.descriptor.presets.find((p) => p.id === store.profile?.preset)?.sortMode"
                        :descriptor="store.descriptor"
                        :rows="store.result?.results ?? []"
                        @compare="store.openComparison"
                    >
                        <template #summary="scope">
                            <slot
                                name="summary"
                                :summary="scope.row.summary"
                                :variant="scope.variant"
                            >
                                –
                            </slot>
                        </template>
                    </DSimilarityResultList>
                </div>
            </div>
            <DSimilarityCompare
                v-if="store.comparison"
                :comparison="store.comparison"
                :patient="store.view.patient"
                :descriptor="store.descriptor"
                @close="store.closeComparison"
                @retry="store.retryComparison"
                @requery="requery"
            >
                <template #patient="scope">
                    <slot
                        name="summary"
                        :summary="scope.summary"
                        :variant="scope.variant"
                    >
                        –
                    </slot>
                </template>
                <template #summary="scope">
                    <slot
                        name="summary"
                        :summary="scope.row.summary"
                        :variant="scope.variant"
                    >
                        –
                    </slot>
                </template>
            </DSimilarityCompare>
        </template>
        <VCAlert
            v-if="store.status === 'error' && !store.view"
            role="alert"
            :title="store.errorTitle"
        >
            <p>{{ store.message }}</p><VCButton
                color="neutral"
                variant="soft"
                @click="store.load(api, useCase, patientId)"
            >
                Erneut versuchen
            </VCButton>
        </VCAlert>
        <div
            v-if="store.status === 'loading' && !store.view"
            role="status"
            class="space-y-2"
        >
            <p>Ähnliche Patienten werden gesucht …</p>
            <div
                v-for="n in 3"
                :key="n"
                class="h-[120px] animate-pulse rounded bg-bg-muted"
            />
        </div>
    </div>
</template>

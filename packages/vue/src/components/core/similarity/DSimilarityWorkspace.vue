<script setup lang="ts">
import { VCButton } from '@vuecs/button';
import { extend } from '@vuecs/core';
import { similarityFocus } from './utils';
import { VCAlert, VCEmptyState } from '@vuecs/elements';
import { VCPlaceholder } from '@vuecs/placeholder';
import { VCIcon } from '@vuecs/icon';
import type { ISimilarityAPI, UseCase } from '@dnpm-dip/http-kit';
import {
    computed,
    nextTick,
    onMounted,
    onUnmounted,
    ref,
    watch,
    watchEffect,
} from 'vue';
import { effectiveProfile, jsonEqual as similarityJsonEqual } from '@dnpm-dip/kit';
import { useSimilarityWorkspaceStore } from '../../../stores/similarity-workspace';
import DSimilarityMetricPicker from './DSimilarityMetricPicker.vue';
import DSimilarityIndexStrip from './DSimilarityIndexStrip.vue';
import DSimilarityPresetPicker from './DSimilarityPresetPicker.vue';
import DSimilarityParameterPanel from './DSimilarityParameterPanel.vue';
import DSimilarityStatusBar from './DSimilarityStatusBar.vue';
import DSimilarityResultList from './DSimilarityResultList.vue';
import DSimilarityCompare from './DSimilarityCompare.vue';
import DSimilaritySkeletonRows from './DSimilaritySkeletonRows.vue';
import type { SimilarityWorkspaceSlots } from './types';
import { VCFormGroup, VCFormInput, VCFormSelect } from '@vuecs/forms';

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
const detailsOpen = ref(false);
const profileOpen = ref(false);
const legendExpanded = ref(false);
const legend = ref<HTMLElement>();
const legendOverflow = ref(false);
let legendObserver : ResizeObserver | undefined;

watchEffect(() => {
    legendObserver?.disconnect();

    if (!legend.value || typeof ResizeObserver === 'undefined') {
        return;
    }

    legendObserver = new ResizeObserver(() => {
        if (!legendExpanded.value && legend.value) {
            legendOverflow.value = legend.value.scrollHeight > legend.value.clientHeight;
        }
    });
    legendObserver.observe(legend.value);
});

let media : MediaQueryList | undefined;
function resize() {
    wide.value = media?.matches ?? false;
}
onMounted(() => {
    media = window.matchMedia('(min-width: 1280px)');
    resize();
    media.addEventListener('change', resize);
});
onUnmounted(() => {
    legendObserver?.disconnect();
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
const hasWeights = computed(() => store.descriptor?.aggregation.kind === 'WEIGHTED_SUM' &&
    store.descriptor.parameters.some((p) => p.kind === 'WEIGHT_STEP' && p.visibility === 'USER' && p.modality !== null));
const sortSentence = computed(() => {
    if (selectedPreset.value?.sortMode === 'LABEL') {
        return hasWeights.value ? 'Sortiert nach Einstufung, innerhalb einer Stufe nach der Gewichtung.' :
            'Sortiert nach Einstufung, innerhalb einer Stufe nach dem Rangwert.';
    }

    return hasWeights.value ? 'Sortiert nach der Gewichtung. Die Einstufung folgt festen Regeln und ändert sich mit der Gewichtung nicht.' :
        'Sortiert nach dem Rangwert.';
});
const features = computed(() => store.result?.queryFeatures ?? store.view?.queryFeatures ?? []);
</script>
<template>
    <div
        class="space-y-2 text-sm font-normal break-normal hyphens-auto
               [&_:focus]:ring-0 [&_:focus]:[box-shadow:none]! [&_:focus:not(:focus-visible)]:outline-none
               [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-solid
               [&_:focus-visible]:outline-offset-2 [&_:focus-visible]:outline-primary-500"
        lang="de"
    >
        <template v-if="store.config && store.profile && store.descriptor && store.view">
            <div class="grid min-w-0 gap-4 xl:grid-cols-[24rem_minmax(0,1fr)] xl:items-start">
                <div
                    class="min-w-0 space-y-2 xl:sticky xl:top-20 xl:max-h-[calc(100vh-6rem)] xl:overflow-y-auto"
                >
                    <VCButton
                        type="button"
                        size="sm"
                        color="neutral"
                        variant="outline"
                        class="w-full justify-between text-left font-semibold xl:hidden"
                        :aria-expanded="profileOpen"
                        @click="profileOpen = !profileOpen"
                    >
                        Profil anpassen · {{ selectedPreset?.label }}{{ customised ? ' (angepasst)' : '' }}
                        <VCIcon
                            :name="profileOpen ? 'fa6-solid:chevron-up' : 'fa6-solid:chevron-down'"
                            class="ms-auto shrink-0"
                            aria-hidden="true"
                        />
                    </VCButton>
                    <div
                        v-show="wide || profileOpen"
                        class="space-y-2"
                    >
                        <h2 class="section-label">
                            Einstellungen
                        </h2>
                        <div
                            role="group"
                            aria-label="Einstellungen"
                            class="space-y-2"
                        >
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
                            </div>
                        </div>
                    </div>
                </div>
                <div class="min-w-0 space-y-1">
                    <section
                        class="min-w-0 rounded-md border border-border bg-bg px-3 py-2"
                        aria-label="Indexpatient"
                    >
                        <div class="flex min-w-0 items-center gap-2">
                            <div class="min-w-0 flex-1 [&_p]:line-clamp-1 sm:[&_p]:line-clamp-none">
                                <slot
                                    name="summary"
                                    :summary="store.view.patient"
                                    variant="compact"
                                >
                                    –
                                </slot>
                            </div>
                            <button
                                type="button"
                                class="shrink-0 text-xs font-semibold text-fg hover:underline"
                                :aria-expanded="detailsOpen"
                                @click="detailsOpen = !detailsOpen"
                            >
                                Details <VCIcon
                                    :name="detailsOpen ? 'fa6-solid:chevron-up' : 'fa6-solid:chevron-down'"
                                    aria-hidden="true"
                                />
                            </button>
                        </div>
                        <div
                            v-if="detailsOpen"
                            class="py-2"
                        >
                            <slot
                                name="summary"
                                :summary="store.view.patient"
                                variant="full"
                            >
                                –
                            </slot>
                        </div>
                        <DSimilarityIndexStrip
                            :descriptor="store.descriptor"
                            :features="features"
                            :states="store.profile.featureStates"
                            @update:state="store.setFeatureState"
                        />
                    </section>
                    <h2 class="sr-only">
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
                            <VCFormGroup
                                label-content="Mindestübereinstimmung"
                                :theme-class="{ label: 'text-xs font-semibold' }"
                                class="flex items-center gap-2 text-xs font-semibold"
                            >
                                <VCFormSelect
                                    :theme-class="{ item: extend(similarityFocus) }"
                                    aria-label="Mindestübereinstimmung"
                                    :model-value="store.minLabel"
                                    :options="store.descriptor.labels.map(label => ({ value: label.id, label: `${label.symbol} ${label.text}` }))"
                                    :disabled="store.status === 'loading'"
                                    @update:model-value="store.setMinLabel(String($event))"
                                />
                            </VCFormGroup>
                            <VCFormGroup
                                label-content="Anzahl"
                                :theme-class="{ label: 'text-xs font-semibold' }"
                                class="flex items-center gap-2 text-xs font-semibold"
                            >
                                <VCFormInput
                                    v-model="limitInput"
                                    aria-label="Anzahl"
                                    type="number"
                                    :disabled="store.status === 'loading'"
                                    min="1"
                                    :max="store.config.limits.maxLimit"
                                    @change="changeLimit"
                                />
                            </VCFormGroup>
                        </div>
                    </DSimilarityStatusBar>
                    <ul
                        aria-label="Hinweise zur Suche"
                        class="min-h-4 px-3 text-xs text-fg"
                    >
                        <li
                            v-for="warning in (store.result?.warnings ?? store.view.warnings)"
                            :key="warning.code"
                        >
                            <VCIcon
                                name="fa6-solid:triangle-exclamation"
                                class="text-warning-700 dark:text-warning-300"
                                aria-hidden="true"
                            /> {{ warning.text }} {{ warning.items.join(' · ') }}
                        </li>
                    </ul>
                    <div
                        v-if="store.result?.results.length"
                        class="px-3"
                    >
                        <slot
                            name="overview"
                            :overview="store.result.overview"
                            :counts="store.result.counts"
                            variant="compact"
                        />
                    </div>
                    <div class="px-3 text-xs text-fg-muted">
                        <p
                            v-if="store.result?.labelLegend ?? store.view.labelLegend"
                            ref="legend"
                            :class="{ 'line-clamp-3': !legendExpanded }"
                            class="whitespace-pre-line"
                        >
                            <span class="font-semibold text-fg">So wird eingestuft:</span> {{ store.result?.labelLegend ?? store.view.labelLegend }}
                        </p>
                        <VCButton
                            v-if="legendOverflow"
                            size="sm"
                            color="neutral"
                            variant="ghost"
                            @click="legendExpanded = !legendExpanded"
                        >
                            {{ legendExpanded ? 'Weniger anzeigen' : 'Mehr anzeigen' }}
                        </VCButton>
                        <p>{{ sortSentence }}</p>
                    </div>
                    <VCAlert
                        v-if="store.status === 'error'"
                        role="alert"
                        color="error"
                        variant="soft"
                        size="sm"
                    >
                        <VCIcon
                            name="fa6-solid:circle-exclamation"
                            aria-hidden="true"
                        />
                        <p class="font-semibold">
                            Die Suche konnte nicht ausgeführt werden.
                        </p>
                        <p v-if="store.message !== 'Die Suche konnte nicht ausgeführt werden.'">
                            {{ store.message }}
                        </p>
                        <p v-if="store.result?.results.length">
                            Die Liste zeigt noch das Ergebnis der vorherigen Einstellungen.
                        </p>
                        <VCButton
                            color="neutral"
                            variant="outline"
                            size="sm"
                            @click="requery"
                        >
                            Erneut suchen
                        </VCButton>
                    </VCAlert>
                    <DSimilarityResultList
                        v-if="store.result || store.status === 'loading'"
                        ref="results"
                        :loading="store.status === 'loading' || store.status === 'requerying'"
                        :failed="store.status === 'error'"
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
                    <p
                        v-if="store.result"
                        class="px-3 pt-2 text-xs tabular-nums text-fg-muted"
                    >
                        <template v-if="store.result.counts.eligible !== null">
                            {{ store.result.counts.returned.toLocaleString('de-DE') }} von
                            {{ store.result.counts.eligible.toLocaleString('de-DE') }} vergleichbaren Fällen angezeigt.
                            <template v-if="store.result.counts.returned < store.result.counts.eligible">
                                Mehr Fälle über „Anzahl“.
                            </template>
                        </template>
                        <template v-else>
                            {{ store.result.counts.returned.toLocaleString('de-DE') }} Fälle angezeigt.
                        </template>
                    </p>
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
                <template
                    v-if="$slots.comparison"
                    #comparison="scope"
                >
                    <slot
                        name="comparison"
                        v-bind="scope"
                    />
                </template>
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
        <VCEmptyState
            v-if="store.status === 'error' && !store.view && store.availability[useCase.toUpperCase()] === 'no'"
            role="status"
            :title="store.message"
            :theme-class="{ title: 'text-sm font-semibold' }"
        >
            <template #icon>
                <VCIcon
                    name="fa6-solid:power-off"
                    aria-hidden="true"
                />
            </template>
        </VCEmptyState>
        <VCAlert
            v-else-if="store.status === 'error' && !store.view"
            role="alert"
            color="error"
            variant="soft"
            size="sm"
            :title="store.errorTitle"
        >
            <VCIcon
                name="fa6-solid:circle-exclamation"
                aria-hidden="true"
            />
            <p>{{ store.message }}</p><VCButton
                color="neutral"
                variant="outline"
                size="sm"
                @click="store.load(api, useCase, patientId)"
            >
                Erneut versuchen
            </VCButton>
        </VCAlert>
        <div
            v-if="store.status === 'loading' && !store.view"
            role="status"
            class="grid gap-4 xl:grid-cols-[24rem_minmax(0,1fr)]"
        >
            <div
                class="space-y-2 rounded-md border border-border bg-bg px-3 py-2"
                aria-hidden="true"
            >
                <VCPlaceholder
                    v-for="n in 3"
                    :key="n"
                    animation="wave"
                    class="h-4 w-full"
                />
            </div>
            <div class="min-w-0 space-y-3">
                <div
                    class="space-y-2 rounded-md border border-border bg-bg px-3 py-2"
                    aria-hidden="true"
                >
                    <VCPlaceholder
                        v-for="n in 2"
                        :key="n"
                        animation="wave"
                        class="h-4 w-full"
                    />
                </div>
                <p>
                    <VCIcon
                        name="fa6-solid:spinner"
                        class="animate-spin"
                        aria-hidden="true"
                    /> Ähnliche Patienten werden gesucht …
                </p>
                <VCPlaceholder
                    animation="wave"
                    class="h-4 w-80 max-w-full"
                />
                <DSimilaritySkeletonRows />
            </div>
        </div>
    </div>
</template>

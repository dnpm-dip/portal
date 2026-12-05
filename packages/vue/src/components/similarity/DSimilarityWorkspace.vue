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
import type { SimilarityWorkspaceSlots } from './types';

defineSlots<SimilarityWorkspaceSlots>();

const props = defineProps<{
    api: ISimilarityAPI,
    useCase: UseCase | Lowercase<UseCase>,
    patientId: string,
    subtitle?: string,
    backLink?: string
}>();
const store = useSimilarityWorkspaceStore();
const results = ref<InstanceType<typeof DSimilarityResultList>>();
const statusBar = ref<InstanceType<typeof DSimilarityStatusBar>>();
const wide = ref(false);
const details = ref<HTMLDetailsElement>();
function closeDetails(event: Event) {
    if (!(details.value?.open && (event instanceof KeyboardEvent || !details.value.contains(event.target as Node)))) {
        return;
    }

    details.value.open = false;
    details.value.querySelector('summary')?.focus({ preventScroll: true });
}
function escapeDetails(event: KeyboardEvent) {
    if (event.key === 'Escape') {
        closeDetails(event);
    }
}
let media: MediaQueryList | undefined;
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
    store.closeComparison();
});

onMounted(() => {
    void store.load(props.api, props.useCase, props.patientId);
});
watch(() => [props.api, props.useCase, props.patientId] as const, () => {
    store.closeComparison(); void store.load(props.api, props.useCase, props.patientId);
});

async function requery() {
    store.closeComparison();
    await store.apply();
    await nextTick();
    results.value?.$el.focus({ preventScroll: true });
    statusBar.value?.$el.scrollIntoView({ block: 'nearest' });
    window.scrollTo({ top: 0 });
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
async function changeLimit(event: Event) {
    const input = event.target as HTMLInputElement;

    await store.setLimit(Number(input.value));
    input.value = String(store.limit);
}
const selectedPreset = computed(() => store.descriptor?.presets.find((p) => p.id === store.profile?.preset));
const sortSentence = computed(() => selectedPreset.value?.sortMode === 'LABEL' ?
    'Sortiert nach Einstufung, innerhalb einer Stufe nach der Gewichtung links.' :
    'Sortiert nach der Gewichtung links. Die Einstufung folgt festen Regeln und ändert sich mit der Gewichtung nicht.');
const features = computed(() => store.result?.queryFeatures ?? store.view?.queryFeatures ?? []);
</script>
<template>
    <main
        class="space-y-2"
        aria-label="Ähnliche Patienten"
    >
        <header class="flex items-center gap-4">
            <span class="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary-600 text-xl text-on-primary shadow-md">
                <VCIcon name="fa6-solid:people-arrows" />
            </span>
            <div class="min-w-0">
                <h1
                    class="text-2xl font-bold tracking-tight"
                    tabindex="-1"
                >
                    Ähnliche Patienten
                </h1><p class="text-sm text-fg-muted">
                    {{ subtitle }} · Indexpatient {{ patientId }}
                </p>
            </div>
            <VCButton
                v-if="backLink"
                as="a"
                :href="backLink"
                color="neutral"
                variant="soft"
                size="sm"
                class="ms-auto"
            >
                ← Zum Patienten
            </VCButton>
        </header>
        <template v-if="store.config && store.profile && store.descriptor && store.view">
            <div class="similarity-layout">
                <details
                    class="similarity-controls space-y-2"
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
                </details>
                <div class="similarity-patients min-w-0 space-y-1">
                    <section
                        class="similarity-index-band entity-card flex min-w-0 items-center gap-2 p-2"
                        aria-label="Indexpatient"
                    >
                        <div class="min-w-0 flex-1">
                            <slot
                                name="patient"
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
                            <div class="similarity-patient-details entity-card bg-bg p-3">
                                <slot
                                    name="patient"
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
                        :warnings="store.result?.warnings ?? store.view.warnings"
                        :reason="store.requeryReason"
                        :status="store.status"
                        :message="store.status === 'error' ? '' : store.message"
                    >
                        <div class="flex flex-wrap items-center gap-2">
                            <label class="text-sm">Mindestübereinstimmung <select
                                :value="store.minLabel"
                                :disabled="store.status === 'loading'"
                                class="rounded border border-border bg-bg p-1"
                                @change="store.setMinLabel(($event.target as HTMLSelectElement).value)"
                            ><option
                                v-for="label in store.descriptor.labels"
                                :key="label.id"
                                :value="label.id"
                            >{{ label.symbol }} {{ label.text }}</option></select></label>
                            <label class="text-sm">Anzahl <input
                                type="number"
                                :disabled="store.status === 'loading'"
                                :value="store.limit"
                                min="1"
                                :max="store.config.limits.maxLimit"
                                class="rounded border border-border bg-bg p-1"
                                @change="changeLimit"
                            ></label>
                        </div>
                    </DSimilarityStatusBar>
                    <slot
                        v-if="store.result"
                        name="overview"
                        :overview="store.result.overview"
                        :counts="store.result.counts"
                        variant="compact"
                    />
                    <div class="similarity-legend text-xs text-fg-muted">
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
                    <div
                        class="h-4 overflow-hidden text-xs text-fg-muted"
                        :title="(store.result?.warnings ?? store.view.warnings).map((w) => [w.text, ...w.items].join(' · ')).join(' ')"
                    >
                        <span
                            v-for="warning in (store.result?.warnings ?? store.view.warnings)"
                            :key="warning.code"
                        >⚠ {{ warning.text }} {{ warning.items.join(' · ') }}</span>
                    </div>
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
                                v-bind="scope"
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
        <VCAlert
            v-if="store.status === 'error' && !store.view"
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
            class="space-y-2"
        >
            <div
                v-for="n in 3"
                :key="n"
                class="h-[120px] animate-pulse rounded bg-bg-muted"
            />
        </div>
        <DSimilarityStatusBar
            v-if="!store.config || !store.profile || !store.descriptor || !store.view"
            :counts="store.result?.counts"
            :descriptor="store.descriptor ?? undefined"
            :warnings="store.result?.warnings ?? store.view?.warnings ?? []"
            :reason="store.requeryReason"
            :status="store.status"
            :message="store.status === 'error' ? '' : store.message"
        />
    </main>
</template>

<style scoped>
main { --vc-color-fg-muted: var(--vc-color-fg); }
main :deep(h2), main :deep(.text-fg-muted) { color: var(--vc-color-fg); }
.similarity-index-band { padding: 0.375rem 0.5rem; }
.similarity-legend { font-size: 0.6875rem; line-height: 0.875rem; }
.similarity-layout { display: grid; gap: 1rem; min-width: 0; }
.similarity-controls { min-width: 0; }
.similarity-patient-details { position: absolute; right: 1rem; z-index: 10; max-width: min(40rem, 90vw); }
@media (min-width: 1280px) {
    .similarity-layout { grid-template-columns: 24rem minmax(0, 1fr); align-items: start; }
    .similarity-controls { position: sticky; top: 5rem; max-height: calc(100vh - 6rem); overflow-y: auto; }
    .similarity-controls > summary { display: none; }
}
</style>

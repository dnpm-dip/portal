<script setup lang="ts">
import type { MetricDescriptor } from '@dnpm-dip/http-kit';
import {
    computed,
    nextTick,
    onMounted,
    onUnmounted,
    ref,
    watch,
} from 'vue';
import { VCButton } from '@vuecs/button';
import { VCAlert } from '@vuecs/elements';
import { VCIcon } from '@vuecs/icon';
import type { Comparison } from '../../stores/similarity-workspace/types';
import DSimilarityLabel from './DSimilarityLabel.vue';
import DSimilarityExplanation from './DSimilarityExplanation.vue';
import { similarityIcon } from './icons';
import type { SimilarityPatientScope, SimilarityRowScope } from './types';

defineSlots<{
    patient?: (scope: SimilarityPatientScope) => unknown,
    summary?: (scope: SimilarityRowScope) => unknown
}>();

const props = defineProps<{
    descriptor: MetricDescriptor,
    comparison: Comparison,
    patient: unknown
}>();
const emit = defineEmits<{
    close: [],
    retry: [],
    requery: []
}>();
const dialog = ref<HTMLElement>();
let previous: HTMLElement | null = null;
const sections = computed(() => (props.comparison.explained?.modalities ?? []).map((m) => ({
    ...m,
    index: props.descriptor.modalities.findIndex((d) => d.id === m.modality),
}))
    .sort((a, b) => a.order - b.order || a.index - b.index));

onMounted(() => {
    previous = document.activeElement as HTMLElement; dialog.value?.focus();
});
onUnmounted(() => {
    const target = previous?.isConnected ? previous :
        document.querySelector<HTMLElement>('section[aria-label="Ähnliche Patienten"]') ??
        document.querySelector<HTMLElement>('main[aria-label="Ähnliche Patienten"] :is(h1, h2)[tabindex="-1"]') ??
        document.querySelector<HTMLElement>('main');

    if (target?.tagName === 'MAIN' && !target.hasAttribute('tabindex')) {
        target.tabIndex = -1;
    }

    target?.focus();
});

const announcement = ref('');
const announcementReady = ref(false);
let announcementTimer: ReturnType<typeof setTimeout>;

onMounted(() => {
    announcementTimer = setTimeout(() => {
        announcementReady.value = true;
    }, 100);
});
onUnmounted(() => clearTimeout(announcementTimer));

watch(() => [props.comparison.status, props.comparison.message, announcementReady.value], async () => {
    await nextTick();

    if (!announcementReady.value) {
        return;
    }

    const texts = {
        loading: 'Vergleich wird geladen …',
        ready: 'Vergleich geladen',
        error: props.comparison.message,
        stale: props.comparison.message,
    };

    announcement.value = texts[props.comparison.status];
}, { immediate: true });

function retry() {
    dialog.value?.focus();
    emit('retry');
}
function keyboard(event: KeyboardEvent) {
    if (event.key === 'Escape') {
        event.preventDefault(); emit('close');
    }

    if (event.key !== 'Tab') {
        return;
    }

    const nodes = dialog.value?.querySelectorAll<HTMLElement>('button, a[href], input, select, summary, [tabindex="0"]');

    if (!nodes?.length) {
        event.preventDefault();

        return;
    }

    const first = nodes[0]; const last = nodes[nodes.length - 1];

    if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog.value)) {
        event.preventDefault(); last?.focus();
    } else if (!event.shiftKey && (document.activeElement === last || document.activeElement === dialog.value)) {
        event.preventDefault(); first?.focus();
    }
}
</script>
<template>
    <div
        class="fixed inset-0 z-50 flex items-center justify-center bg-bg/80 p-4"
        @click.self="emit('close')"
    >
        <section
            ref="dialog"
            role="dialog"
            aria-modal="true"
            aria-label="Patientenvergleich"
            tabindex="-1"
            class="entity-card h-[90vh] w-full max-w-5xl space-y-4 overflow-auto bg-bg p-6"
            @keydown="keyboard"
        >
            <div class="flex items-center justify-between">
                <h2 class="text-xl font-bold">
                    Patientenvergleich
                </h2><VCButton
                    color="neutral"
                    variant="soft"
                    @click="emit('close')"
                >
                    Schließen
                </VCButton>
            </div>
            <p class="flex flex-wrap items-center gap-1 text-sm">
                <DSimilarityLabel :label="descriptor.labels.find((l) => l.id === comparison.row.label)" />
                · Rang {{ comparison.row.rank }} · Rangwert
                {{ comparison.row.S.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }}
            </p>
            <section v-if="comparison.status === 'ready' && comparison.explained?.explanation">
                <h3 class="section-label">
                    Einstufung
                </h3><DSimilarityExplanation
                    :explanation="comparison.explained.explanation"
                    :descriptor="descriptor"
                    :row="comparison.explained"
                    :modality="null"
                />
            </section>
            <div class="comparison-patients">
                <section>
                    <h3 class="section-label">
                        Indexpatient
                    </h3>
                    <slot
                        name="patient"
                        :summary="patient"
                        variant="full"
                    >
                        –
                    </slot>
                </section>
                <section>
                    <h3 class="section-label">
                        Vergleichsfall
                    </h3>
                    <slot
                        name="summary"
                        :row="comparison.row"
                        variant="full"
                    >
                        –
                    </slot>
                </section>
            </div>
            <p
                role="status"
                class="sr-only"
            >
                {{ announcement }}
            </p>
            <div
                class="space-y-4"
                :aria-busy="comparison.status === 'loading'"
            >
                <p
                    v-if="comparison.status === 'loading'"
                    aria-hidden="true"
                >
                    <VCIcon
                        name="fa6-solid:spinner"
                        class="animate-spin"
                    /> Vergleich wird geladen …
                </p>
                <template v-if="comparison.status === 'ready' && comparison.explained">
                    <section
                        v-for="section in sections"
                        :key="section.modality"
                    >
                        <h3 class="section-label">
                            <VCIcon :name="similarityIcon(descriptor.modalities[section.index]?.icon ?? '')" />
                            {{ descriptor.modalities[section.index]?.label }}
                        </h3>
                        <DSimilarityExplanation
                            :explanation="section.explanation"
                            :descriptor="descriptor"
                            :row="comparison.explained"
                            :modality="section.modality"
                        />
                    </section>
                </template>
                <template v-else-if="comparison.status === 'error' || comparison.status === 'stale'">
                    <VCAlert
                        role="presentation"
                        :title="comparison.errorTitle"
                    >
                        <p>{{ comparison.message }}</p>
                    </VCAlert>
                    <VCButton
                        v-if="comparison.status === 'error'"
                        color="neutral"
                        variant="soft"
                        @click="retry"
                    >
                        Erneut versuchen
                    </VCButton>
                    <VCButton
                        v-else
                        color="neutral"
                        variant="soft"
                        @click="emit('requery')"
                    >
                        Neu suchen
                    </VCButton>
                </template>
            </div>
        </section>
    </div>
</template>

<style scoped>
.comparison-patients { display: grid; grid-template-columns: minmax(0, 1fr); gap: 1rem; }
.comparison-patients > section { min-width: 0; overflow-wrap: anywhere; }
@media (min-width: 640px) {
    .comparison-patients { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
</style>

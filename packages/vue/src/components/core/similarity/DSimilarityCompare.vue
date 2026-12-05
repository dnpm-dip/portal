<script setup lang="ts">
import { numberText } from './utils';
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
import { VCModal, VCModalContent, VCModalTitle } from '@vuecs/overlays';
import { VCIcon } from '@vuecs/icon';
import type { Comparison } from '../../../stores/similarity-workspace/types';
import DSimilarityLabel from './DSimilarityLabel.vue';
import DSimilarityExplanation from './DSimilarityExplanation.vue';
import { similarityIcon } from './icons';
import type { SimilarityPatientScope, SimilarityRowScope } from './types';

defineSlots<{
    patient? : (scope : SimilarityPatientScope) => unknown,
    summary? : (scope : SimilarityRowScope) => unknown
}>();

const props = defineProps<{
    descriptor : MetricDescriptor,
    comparison : Comparison,
    patient : unknown
}>();
const emit = defineEmits<{
    close : [],
    retry : [],
    requery : []
}>();
const sections = computed(() => (props.comparison.explained?.modalities ?? []).map((m) => ({
    ...m,
    index: props.descriptor.modalities.findIndex((d) => d.id === m.modality),
}))
    .sort((a, b) => a.order - b.order || a.index - b.index));

const announcement = ref('');
const announcementReady = ref(false);
let announcementTimer : ReturnType<typeof setTimeout>;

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
    emit('retry');
}
</script>
<template>
    <VCModal
        :open="true"
        @update:open="!$event && emit('close')"
    >
        <VCModalContent
            aria-label="Patientenvergleich"
            aria-modal="true"
            :aria-describedby="undefined"
            class="rounded-md border border-border text-sm h-[90vh] w-full max-w-5xl space-y-4 overflow-auto bg-bg p-6"
        >
            <div class="flex items-center justify-between">
                <VCModalTitle class="text-lg font-bold">
                    Patientenvergleich
                </VCModalTitle>
                <VCButton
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
                {{ numberText(comparison.row.S) }}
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
            <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 [&>section]:min-w-0 [&>section]:wrap-anywhere">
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
        </VCModalContent>
    </VCModal>
</template>

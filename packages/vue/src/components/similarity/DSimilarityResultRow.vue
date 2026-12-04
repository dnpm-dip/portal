<script setup lang="ts">
import type { MetricDescriptor, Row } from '@dnpm-dip/http-kit';
import { computed } from 'vue';
import { VCButton } from '@vuecs/button';
import { VCIcon } from '@vuecs/icon';
import DSimilarityExplanation from './DSimilarityExplanation.vue';
import DSimilarityLabel from './DSimilarityLabel.vue';
import { similarityColor, similarityIcon } from './icons';
import type { SimilarityRowScope } from './types';

defineSlots<{ summary?: (scope: SimilarityRowScope) => unknown }>();

const props = defineProps<{ descriptor: MetricDescriptor, row: Row }>();
const emit = defineEmits<{ compare: [row: Row] }>();
const label = computed(() => props.descriptor.labels.find((l) => l.id === props.row.label));
const modalities = computed(() => props.descriptor.modalities.map((m, i) => ({
    ...m,
    i,
    score: props.row.modalities.find((s) => s.modality === m.id),
})));
function scoreText(score: number) {
    return props.descriptor.modalityScale.kind === 'PERCENTILE' ? `${score.toFixed(1)} %` : score.toFixed(3);
}
</script>
<template>
    <article class="similarity-row entity-card min-w-0 space-y-1 px-2 py-1">
        <div class="flex flex-wrap items-center gap-2">
            <span class="text-fg-muted">{{ row.rank }}.</span>
            <DSimilarityLabel :label="label" />
            <span
                v-if="label && label.rank >= descriptor.hitMinRank"
                class="text-sm"
            >Treffer</span>
            <span class="text-sm">Gesamt: {{ row.S.toFixed(3) }}<span v-if="row.C !== null"> · Abdeckung: {{ row.C.toFixed(3) }}</span></span>
            <VCButton
                color="neutral"
                variant="soft"
                size="xs"
                class="ms-auto"
                @click="emit('compare', row)"
            >
                Vergleichen
            </VCButton>
        </div>
        <div class="min-w-0 truncate">
            <slot
                name="summary"
                :row="row"
                variant="compact"
            >
                –
            </slot>
        </div>
        <div
            v-if="modalities.length"
            class="grid auto-cols-fr grid-flow-col gap-2"
        >
            <div
                v-for="modality in modalities"
                :key="modality.id"
                class="min-w-0 truncate text-xs"
                :style="{ '--similarity-color': similarityColor(modality.i) }"
            >
                <span class="inline-block max-w-full truncate align-bottom">
                    <VCIcon :name="similarityIcon(modality.icon)" /> {{ modality.label }}:
                </span>
                <span
                    v-if="!modality.score?.assessable"
                    class="similarity-hatched"
                >nicht vergleichbar</span>
                <span v-else-if="modality.score.s === null">nicht bewertet</span>
                <template v-else-if="descriptor.modalityScale.kind !== 'NONE'">
                    <span>{{ scoreText(modality.score.s) }}</span>
                    <div class="h-2 rounded bg-bg-muted">
                        <div
                            class="h-2 rounded"
                            data-score-bar
                            :style="{ width: `${modality.score.s * (descriptor.modalityScale.kind === 'UNIT_INTERVAL' ? 100 : 1)}%`,
                                      background: similarityColor(modality.i) }"
                        />
                    </div>
                </template>
                <span
                    v-if="modality.score?.contribution !== null &&
                        modality.score?.contribution !== undefined"
                    class="sr-only"
                > · Beitrag: {{ modality.score.contribution.toFixed(3) }}</span>
                <div
                    v-if="modality.score?.contribution !== null && modality.score?.contribution !== undefined"
                    class="h-1 rounded bg-bg-muted"
                    role="img"
                    :aria-label="`Beitrag zum Gesamtwert: ${modality.score.contribution.toFixed(3)}`"
                    :title="`Beitrag: ${modality.score.contribution.toFixed(3)}`"
                >
                    <div
                        class="h-1 rounded"
                        :style="{ width: `${modality.score.contribution * 100}%`, background: similarityColor(modality.i) }"
                    />
                </div>
                <div class="row-explanation">
                    <DSimilarityExplanation
                        v-if="modality.score"
                        :explanation="modality.score.explanation"
                        :row="row"
                        :descriptor="descriptor"
                        :modality="modality.id"
                        row-mode
                    />
                </div>
            </div>
        </div>
        <p
            v-if="descriptor.modalityScale.text"
            class="sr-only"
        >
            {{ descriptor.modalityScale.text }}
        </p>
        <DSimilarityExplanation
            v-if="row.explanation"
            :explanation="row.explanation"
            :descriptor="descriptor"
            :row="row"
            row-mode
        />
    </article>
</template>
<style scoped>
.similarity-row { padding: 0.5rem; }
.row-explanation { overflow: hidden; white-space: nowrap; height: 1.25rem; }
.similarity-hatched::before {
    content: '';
    display: inline-block;
    width: 0.75rem;
    height: 0.5rem;
    margin-right: 0.25rem;
    background: repeating-linear-gradient(135deg,
        transparent, transparent 3px, var(--vc-color-border) 3px, var(--vc-color-border) 5px);
}
</style>

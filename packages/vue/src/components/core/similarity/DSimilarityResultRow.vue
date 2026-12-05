<script setup lang="ts">
import { numberText } from './utils';
import type { CompactRow, MetricDescriptor } from '@dnpm-dip/http-kit';
import { computed } from 'vue';
import { VCButton } from '@vuecs/button';
import { VCIcon } from '@vuecs/icon';
import DSimilarityRowItems from './DSimilarityRowItems.vue';
import DSimilarityLabel from './DSimilarityLabel.vue';
import { similarityColor, similarityIcon } from './icons';
import type { SimilarityRowScope } from './types';

defineSlots<{ summary? : (scope : SimilarityRowScope) => unknown }>();

const props = defineProps<{ descriptor : MetricDescriptor, row : CompactRow }>();
const emit = defineEmits<{ compare : [row : CompactRow] }>();
const rowItems = computed(() => [
    ...(props.row.rowItems ? [props.row.rowItems] : []),
    ...props.descriptor.modalities.flatMap((m) => {
        const score = props.row.modalities.find((entry) => entry.modality === m.id);

        return score ? [score.rowItems] : [];
    }),
]);
const label = computed(() => props.descriptor.labels.find((l) => l.id === props.row.label));
const modalities = computed(() => props.descriptor.modalities.map((m, i) => ({
    ...m,
    i,
    score: props.row.modalities.find((s) => s.modality === m.id),
})));
const weighted = computed(() => props.row.modalities.filter((m) => (m.w ?? m.step ?? 0) > 0));

function scoreText(score : number) {
    return props.descriptor.modalityScale.kind === 'PERCENTILE' ? `${numberText(score, 1)} %` : numberText(score);
}
function modalityTitle(score : CompactRow['modalities'][number] | undefined) {
    if (score?.w === 0 || score?.step === 0) {
        return 'Gewicht „aus“: zählt nicht für die Reihenfolge';
    }

    if (!score?.assessable) {
        return 'nicht vergleichbar: Angaben fehlen bei einem der beiden Patienten';
    }

    return `Beitrag zur Reihenfolge: ${score.contribution === null ? '–' : numberText(score.contribution)}`;
}
</script>
<template>
    <article
        class="entity-card min-w-0 px-2 py-1 [&_p.text-sm]:text-xs [&_p.text-sm]:leading-4"
    >
        <div class="flex flex-wrap items-center gap-2">
            <span :title="`Rangwert ${numberText(row.S)}`">Rangwert {{ numberText(row.S) }}</span>
            <span class="text-fg-muted">{{ row.rank }}.</span>
            <DSimilarityLabel :label="label" />
            <span
                v-if="row.C !== null && row.C < 1"
                class="text-xs text-fg-muted"
            >
                vergleichbar in {{ weighted.filter((m) => m.assessable).length }} von {{ weighted.length }} gewichteten Bereichen
            </span>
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
            class="flex flex-wrap gap-2 sm:grid sm:auto-cols-fr sm:grid-flow-col"
        >
            <div
                v-for="modality in modalities"
                :key="modality.id"
                class="min-w-0 text-xs"
                :class="{ 'text-fg-muted': modality.score?.w === 0 || modality.score?.step === 0 }"
            >
                <div class="block items-center gap-1 sm:flex">
                    <span class="min-w-0 truncate">
                        <VCIcon :name="similarityIcon(modality.icon)" /> {{ modality.label }}
                    </span>
                    <span
                        v-if="modality.score?.w === 0 || modality.score?.step === 0"
                        class="block shrink-0 whitespace-nowrap sm:inline"
                        :title="modalityTitle(modality.score)"
                    >nicht gewichtet</span>
                    <span
                        v-else-if="!modality.score?.assessable"
                        class="similarity-hatched before:me-1 before:inline-block
                               before:h-2 before:w-3
                               before:bg-[repeating-linear-gradient(135deg,transparent_0_3px,var(--vc-color-border)_3px_5px)]
                               before:content-[''] block shrink-0 whitespace-nowrap sm:inline text-fg-muted"
                    >–</span>
                    <span v-else-if="modality.score.s === null">–</span>
                    <span
                        v-else-if="descriptor.modalityScale.kind !== 'NONE'"
                        class="block shrink-0 whitespace-nowrap sm:inline"
                    >{{ scoreText(modality.score.s) }}</span>
                </div>
                <span
                    v-if="modality.score?.w !== 0 && modality.score?.step !== 0"
                    :title="modalityTitle(modality.score)"
                >{{ modalityTitle(modality.score) }}</span>
                <div
                    v-if="modality.score?.assessable && modality.score.s !== null &&
                        descriptor.modalityScale.kind !== 'NONE'"
                    class="hidden h-2 rounded bg-bg-muted sm:block"
                >
                    <div
                        class="h-2 rounded"
                        data-score-bar
                        :style="{ width: `${modality.score.s * (descriptor.modalityScale.kind === 'UNIT_INTERVAL' ? 100 : 1)}%`,
                                  background: modality.score.w === 0 || modality.score.step === 0 ?
                                      'var(--vc-color-border)' : similarityColor(modality.i) }"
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
        <DSimilarityRowItems :items="rowItems" />
    </article>
</template>

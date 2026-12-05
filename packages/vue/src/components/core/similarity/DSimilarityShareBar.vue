<script setup lang="ts">
import type { MetricDescriptor } from '@dnpm-dip/http-kit';
import { computed } from 'vue';
import { similarityColor } from './icons';

const props = defineProps<{ descriptor : MetricDescriptor, parameters : Record<string, unknown> }>();
const visible = computed(() => props.descriptor.aggregation.kind === 'WEIGHTED_SUM' && props.descriptor.modalities.length >= 3);
const shares = computed(() => {
    const entries = props.descriptor.modalities.map((m, i) => {
        const p = props.descriptor.parameters.find((s) => s.modality === m.id && s.kind === 'WEIGHT_STEP');

        return {
            ...m,
            index: i,
            weight: props.descriptor.aggregation.stepWeights?.[Number(props.parameters[p?.id ?? ''])] ?? 0,
        };
    });
    const sum = entries.reduce((total, e) => total + e.weight, 0);

    return entries.map((e) => ({ ...e, percent: sum ? (e.weight / sum) * 100 : 0 }));
});
</script>
<template>
    <figure
        v-if="visible"
        aria-label="Gewichtsanteile"
        class="entity-card p-4"
    >
        <div
            class="flex h-3 overflow-hidden rounded-full"
            aria-hidden="true"
        >
            <template
                v-for="entry in shares"
                :key="entry.id"
            >
                <span
                    v-if="entry.weight > 0"
                    :style="{ width: `${entry.percent}%`, background: similarityColor(entry.index) }"
                />
            </template>
        </div>
        <figcaption class="mt-2 flex flex-wrap gap-3 text-sm">
            <span
                v-for="entry in shares"
                :key="entry.id"
            >{{ entry.label }}: {{ Math.round(entry.percent) }} %</span>
        </figcaption>
    </figure>
</template>

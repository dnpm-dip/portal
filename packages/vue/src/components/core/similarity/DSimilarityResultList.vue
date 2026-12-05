<script setup lang="ts">
import type { CompactRow, MetricDescriptor } from '@dnpm-dip/http-kit';
import { VCAlert } from '@vuecs/elements';
import { computed } from 'vue';
import DSimilarityResultRow from './DSimilarityResultRow.vue';
import type { SimilarityRowScope } from './types';

defineSlots<{ summary? : (scope : SimilarityRowScope) => unknown }>();

const props = defineProps<{
    descriptor : MetricDescriptor,
    rows : CompactRow[],
    sortMode? : string,
    loading? : boolean
}>();
const divider = computed(() => {
    const hasHits = props.rows.some((r) => (props.descriptor.labels.find((l) => l.id === r.label)?.rank ?? 0) >= props.descriptor.hitMinRank);

    if (props.sortMode !== 'LABEL' || !hasHits) {
        return -1;
    }

    return props.rows.findIndex((r) => (props.descriptor.labels.find((l) => l.id === r.label)?.rank ?? 0) < props.descriptor.hitMinRank);
});
const threshold = computed(() => props.descriptor.labels.find((l) => l.rank === props.descriptor.hitMinRank));

const emit = defineEmits<{ compare : [row : CompactRow] }>();
</script>
<template>
    <section
        tabindex="-1"
        aria-label="Ähnliche Patienten"
        class="space-y-1"
    >
        <VCAlert
            v-if="!rows.length && !loading"
            class="p-4"
        >
            Kein Fall erfüllt die aktuellen Bedingungen.
            Nehmen Sie „muss übereinstimmen“ bei einem Merkmal zurück oder senken Sie die Mindestübereinstimmung.
        </VCAlert>
        <template v-if="loading">
            <div
                v-for="n in 3"
                :key="n"
                class="h-[120px] animate-pulse rounded bg-bg-muted"
            />
        </template>
        <template
            v-for="(row, index) in rows"
            :key="row.patientId"
        >
            <p
                v-if="index === divider"
                class="border-t border-border pt-2 text-xs text-fg-muted"
            >
                Weitere Fälle unterhalb der Trefferschwelle ({{ threshold?.symbol }} {{ threshold?.text }})
            </p>
            <DSimilarityResultRow
                :descriptor="descriptor"
                :row="row"
                @compare="emit('compare', $event)"
            >
                <template #summary="scope">
                    <slot
                        name="summary"
                        v-bind="scope"
                    >
                        –
                    </slot>
                </template>
            </DSimilarityResultRow>
        </template>
    </section>
</template>

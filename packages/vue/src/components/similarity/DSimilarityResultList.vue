<script setup lang="ts">
import type { CompactRow, MetricDescriptor } from '@dnpm-dip/http-kit';
import DSimilarityResultRow from './DSimilarityResultRow.vue';
import type { SimilarityRowScope } from './types';

defineSlots<{ summary?: (scope: SimilarityRowScope) => unknown }>();

defineProps<{ descriptor: MetricDescriptor, rows: CompactRow[] }>();

const emit = defineEmits<{ compare: [row: CompactRow] }>();
</script>
<template>
    <section
        tabindex="-1"
        aria-label="Ähnliche Patienten"
        class="space-y-2"
    >
        <p
            v-if="!rows.length"
            class="entity-card p-4"
        >
            Keine ähnlichen Patienten mit diesem Profil.
        </p>
        <DSimilarityResultRow
            v-for="row in rows"
            :key="row.patientId"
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
    </section>
</template>

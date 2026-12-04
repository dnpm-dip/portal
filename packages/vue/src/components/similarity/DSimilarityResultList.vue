<script setup lang="ts">
import type { MetricDescriptor, Row } from '@dnpm-dip/http-kit';
import DSimilarityResultRow from './DSimilarityResultRow.vue';

defineProps<{ descriptor: MetricDescriptor, rows: Row[] }>();

const emit = defineEmits<{ compare: [row: Row] }>();
</script>
<template>
    <section
        aria-label="Ähnliche Patienten"
        class="space-y-3"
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

<script setup lang="ts">
import { formatDate } from '@dnpm-dip/vue';
import { computed } from 'vue';
import type { PatientRecord } from '../../domains';
import { summarizePatientRecord } from './patient-record-summary';

const props = defineProps<{ record: PatientRecord }>();

const parts = computed(() => {
    const summary = summarizePatientRecord(props.record);
    const output: { text: string, strong?: boolean }[] = [];

    if (summary.diagnosis) {
        output.push({ text: summary.diagnosis });
    }

    if (summary.findings.length > 0) {
        output.push({ text: summary.findings.join(', ') + (summary.moreFindings > 0 ? ` und ${summary.moreFindings} weitere` : ''), strong: true });
    } else {
        output.push({ text: props.record.ngsReports?.length ? 'keine Alterationen berichtet' : 'kein NGS-Bericht' });
    }

    if (summary.tmb) {
        output.push({ text: summary.tmb });
    }

    output.push({ text: summary.lastBoardDecision ? `letzter Beschluss ${formatDate(summary.lastBoardDecision)}` : 'kein Beschluss' });

    return output;
});
</script>
<template>
    <p class="mb-0 text-sm text-fg-muted">
        <template
            v-for="(part, index) in parts"
            :key="index"
        >
            <span
                v-if="index > 0"
                aria-hidden="true"
            > · </span><span :class="{ 'font-medium text-fg': part.strong }">{{ part.text }}</span>
        </template>
    </p>
</template>

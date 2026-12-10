<script setup lang="ts">
import { formatDate } from '@dnpm-dip/vue';
import { computed } from 'vue';
import type { PatientRecord } from '../../domains';
import { summarizePatientRecord } from './patient-record-summary';

const props = defineProps<{ record: PatientRecord }>();

const summary = computed(() => summarizePatientRecord(props.record));
const findingsText = computed(() => {
    const {
        findings, 
        moreFindings, 
        supportingFindings, 
    } = summary.value;

    if (findings.length === 0) {
        return undefined;
    }

    return {
        supporting: findings.slice(0, supportingFindings).join(', '),
        rest: findings.slice(supportingFindings).join(', ') + (moreFindings > 0 ? ` und ${moreFindings} weitere` : ''),
    };
});
const tail = computed(() => {
    const output: string[] = [];

    if (summary.value.tmb) {
        output.push(summary.value.tmb);
    }

    output.push(summary.value.lastBoardDecision ? `letzter Beschluss ${formatDate(summary.value.lastBoardDecision)}` : 'kein Beschluss');

    return output;
});
</script>
<template>
    <p class="mb-0 text-sm text-fg-muted">
        <template v-if="summary.diagnosis">
            <span>{{ summary.diagnosis }}</span><span aria-hidden="true"> · </span><span class="sr-only">; </span>
        </template>
        <span
            v-if="findingsText"
            class="font-medium text-fg"
        ><span
            v-if="findingsText.supporting"
            class="font-semibold"
            title="Stützt die Empfehlungen des letzten Beschlusses"
        ><span class="sr-only">Grundlage der letzten Empfehlung: </span>{{ findingsText.supporting }}</span><template
            v-if="findingsText.supporting && findingsText.rest"
        >, </template>{{ findingsText.rest }}</span>
        <span v-else>{{ record.ngsReports?.length ? 'keine Alterationen berichtet' : 'kein NGS-Bericht' }}</span>
        <template
            v-for="(text, index) in tail"
            :key="index"
        >
            <span aria-hidden="true"> · </span><span class="sr-only">; </span><span>{{ text }}</span>
        </template>
    </p>
</template>

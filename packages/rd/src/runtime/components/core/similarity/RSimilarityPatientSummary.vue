<script setup lang="ts">
import { rdSimilaritySummarySchema } from '@dnpm-dip/http-kit';
import { DFact } from '@dnpm-dip/vue';
import { computed } from 'vue';

const props = defineProps<{ summary: unknown }>();
const diagnosisSystems = {
    ORPHANET: 'Orphanet',
    ICD10GM: 'ICD-10-GM',
    ALPHA_ID_SE: 'Alpha-ID-SE',
};
const patient = computed(() => {
    const parsed = rdSimilaritySummarySchema.safeParse(props.summary);

    return parsed.success ? parsed.data : null;
});
</script>
<template>
    <div
        v-if="patient"
        role="group"
        class="grid gap-3 md:grid-cols-2"
        aria-label="Patientenzusammenfassung"
    >
        <DFact label="Altersgruppe">
            {{ patient.ageBand ?? '–' }}
        </DFact>
        <DFact label="Geschlecht">
            {{ patient.sex.display || patient.sex.code }}
        </DFact>
        <DFact label="Vitalstatus">
            {{ patient.vitalStatus.display || patient.vitalStatus.code }}
        </DFact>
        <DFact label="Standort">
            {{ patient.managingSite ?? '–' }}
        </DFact>
        <DFact label="Diagnosen">
            <ul v-if="patient.diagnoses?.length">
                <li
                    v-for="diagnosis in patient.diagnoses"
                    :key="`${diagnosis.system}:${diagnosis.code}`"
                >
                    {{ diagnosisSystems[diagnosis.system] }}: {{ diagnosis.code }} – {{ diagnosis.display }}
                </li>
            </ul>
            <span v-else>–</span>
        </DFact>
        <DFact label="Verifikationsstatus">
            {{ patient.verificationStatus ? (patient.verificationStatus.display || patient.verificationStatus.code) : '–' }}
        </DFact>
        <DFact label="Gene">
            {{ patient.genes?.join(', ') || '–' }}
        </DFact>
    </div>
    <p
        v-else
        role="group"
        class="text-fg-muted"
        aria-label="Patientenzusammenfassung"
    >
        –
    </p>
</template>

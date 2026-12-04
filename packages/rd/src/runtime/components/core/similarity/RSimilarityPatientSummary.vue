<script setup lang="ts">
import { rdSimilaritySummarySchema } from '@dnpm-dip/http-kit';
import { DFact } from '@dnpm-dip/vue';
import { computed } from 'vue';

const props = withDefaults(defineProps<{ summary: unknown, variant?: 'compact' | 'full' }>(), { variant: 'full' });
const diagnosisSystems = {
    ORPHANET: 'Orphanet',
    ICD10GM: 'ICD-10-GM',
    ALPHA_ID_SE: 'Alpha-ID-SE',
};
const patient = computed(() => {
    const parsed = rdSimilaritySummarySchema.safeParse(props.summary);

    return parsed.success ? parsed.data : null;
});
const compact = computed(() => {
    const p = patient.value;

    if (!p) {
        return '';
    }

    return [
        ['Altersgruppe', p.ageBand],
        ['Geschlecht', p.sex.display || p.sex.code],
        ['Diagnosen', p.diagnoses?.map((d) => `${diagnosisSystems[d.system]}: ${d.code} – ${d.display}`).join(', ') || null],
        ['Standort', p.managingSite],
        ['Vitalstatus', p.vitalStatus.display || p.vitalStatus.code],
        ['Verifikationsstatus', p.verificationStatus ? (p.verificationStatus.display || p.verificationStatus.code) : null],
        ['Gene', p.genes?.join(', ') || null],
    ].map(([label, value]) => `${label}: ${value ?? '–'}`).join(' · ');
});
</script>
<template>
    <div
        v-if="patient"
        role="group"
        class="min-w-0"
        aria-label="Patientenzusammenfassung"
    >
        <p
            v-if="variant === 'compact'"
            class="truncate text-sm"
            :title="compact"
        >
            {{ compact }}
        </p>
        <div
            v-else
            class="grid gap-3 md:grid-cols-2"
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
    </div>
    <p
        v-else
        class="text-fg-muted"
    >
        Zusammenfassung nicht verfügbar
    </p>
</template>

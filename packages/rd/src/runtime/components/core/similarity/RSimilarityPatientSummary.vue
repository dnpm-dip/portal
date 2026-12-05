<script setup lang="ts">
import { rdSimilaritySummarySchema } from '../../../domains/similarity/schemas';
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

    const diagnosis = p.diagnoses?.find((d) => d.system === 'ORPHANET') ?? p.diagnoses?.[0];

    return [diagnosis ? `${diagnosis.system === 'ORPHANET' && !diagnosis.code.startsWith('ORPHA:') ? `ORPHA:${diagnosis.code}` : diagnosis.code} ${diagnosis.display}` : '–', p.verificationStatus?.display || p.verificationStatus?.code || '–', `Gene: ${p.genes?.join(', ') || '–'}`, p.ageBand ?? '–', (p.sex.display || p.sex.code).toLocaleLowerCase('de-DE'), (p.vitalStatus.display || p.vitalStatus.code).toLocaleLowerCase('de-DE'), p.managingSite ?? '–'].join(' · ');
});
</script>
<template>
    <div
        v-if="patient"
        role="group"
        class="min-w-0 text-sm font-light"
        aria-label="Patientenzusammenfassung"
    >
        <p
            v-if="variant === 'compact'"
            class="truncate text-sm font-light"
            :title="`${compact} · ${patient.diagnoses?.map((d) => `${diagnosisSystems[d.system]}: ${d.code} – ${d.display}`).join(', ') ?? '–'}`"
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

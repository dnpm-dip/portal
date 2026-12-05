<script setup lang="ts">
import { mtbSimilaritySummarySchema } from '../../../domains/similarity/schemas';
import { computed } from 'vue';

const props = withDefaults(defineProps<{ summary: unknown, variant?: 'compact' | 'full' }>(), { variant: 'full' });
const patient = computed(() => {
    const parsed = mtbSimilaritySummarySchema.safeParse(props.summary);

    return parsed.success ? parsed.data : null;
});
const evidence = computed(() => {
    const level = patient.value?.lastRecommendation?.levelOfEvidence;

    return level === 'undefined' ? null : level;
});
const fields = computed<Array<[string, string | number | null | undefined]>>(() => {
    const p = patient.value;

    if (!p) {
        return [];
    }

    return [
        ['Alter bei Diagnose', p.ageYears === null ? null : `${p.ageYears} Jahre`],
        ['Geschlecht', (p.sex.display || p.sex.code)],
        ['Vitalstatus', (p.vitalStatus.display || p.vitalStatus.code)],
        ['Standort', p.managingSite],
        ['Hauptdiagnose', p.mainDiagnosis ? `${p.mainDiagnosis.code} · ${p.mainDiagnosis.display}` : null],
        ['Letzte Empfehlung', p.lastRecommendation ? `${p.lastRecommendation.issuedOn} · ${p.lastRecommendation.medications.map((m) => m.display).join(', ')}` : null],
        ['Evidenzgrad', evidence.value],
        ['Bestes Ansprechen', p.bestResponse ? `${p.bestResponse.response.display} · ${p.bestResponse.date}` : null],
    ];
});
const compact = computed(() => {
    const p = patient.value;

    if (!p) {
        return '';
    }

    const date = p.bestResponse?.date;

    return [p.mainDiagnosis?.code ?? '–', p.lastRecommendation ? `Empfehlung: ${p.lastRecommendation.medications.map((m) => m.display).join(', ')}${evidence.value ? ` (${evidence.value})` : ''}` : 'keine Empfehlung dokumentiert', p.bestResponse ? `Bestes Ansprechen: ${p.bestResponse.response.code || p.bestResponse.response.display} (${date ? `${date.slice(5, 7)}/${date.slice(0, 4)}` : '–'})` : 'Ansprechen: –', p.ageYears === null ? '–' : `${p.ageYears} J.`, (p.sex.display || p.sex.code).toLocaleLowerCase('de-DE'), (p.vitalStatus.display || p.vitalStatus.code).toLocaleLowerCase('de-DE'), p.managingSite ?? '–'].join(' · ');
});
</script>
<template>
    <div
        v-if="patient"
        role="group"
        aria-label="Patientenzusammenfassung"
        class="min-w-0"
    >
        <p
            v-if="variant === 'compact'"
            class="truncate text-sm"
            :title="fields.map(([label, value]) => `${label}: ${value ?? '–'}`).join(' · ')"
        >
            {{ compact }}
        </p>
        <dl
            v-else
            class="grid gap-2 sm:grid-cols-2"
        >
            <div
                v-for="[label, value] in fields"
                :key="label"
            >
                <dt class="text-sm text-fg-muted">
                    {{ label }}
                </dt>
                <dd>{{ value ?? '–' }}</dd>
            </div>
        </dl>
    </div>
    <p v-else>
        Zusammenfassung nicht verfügbar
    </p>
</template>

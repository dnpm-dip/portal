<script setup lang="ts">
import { mtbSimilarityOverviewSchema } from '../../../domains/similarity/schemas';
import { DFact } from '@dnpm-dip/vue';
import { computed, useId } from 'vue';

const responseHeading = useId();
const props = withDefaults(defineProps<{
    overview : unknown,
    variant? : 'compact' | 'full'
}>(), { variant: 'full' });
const data = computed(() => {
    const parsed = mtbSimilarityOverviewSchema.safeParse(props.overview);

    return parsed.success ? parsed.data : null;
});
const compact = computed(() => {
    const d = data.value;

    if (!d) {
        return '';
    }

    const values = [`${d.hits} Treffer`];

    if (d.withRecommendation !== null) {
        values.push(`${d.withRecommendation} mit Empfehlung`);
    }

    if (d.therapyStarted !== null) {
        values.push(`${d.therapyStarted} mit begonnener Therapie`);
    }

    if (d.evaluable !== null) {
        values.push(`${d.evaluable} mit Verlaufsdaten`);
    }

    return values.join(' · ');
});
const responses = computed(() => {
    const d = data.value;

    if (!d) {
        return '';
    }

    const values = [];

    if (d.bestResponse) {
        const distribution = Object.entries(d.bestResponse).map(([code, count]) => `${code} ${count}`).join(' · ');

        values.push(`Bestes Ansprechen: ${distribution}`);
    }

    if (d.responders !== null) {
        values.push(`objektives Ansprechen (CR/PR): ${d.responders}`);
    }

    return values.join(' · ');
});
</script>
<template>
    <section
        v-if="overview !== null"
        aria-label="Ergebnisübersicht"
        data-testid="mtb-similarity-overview"
        :class="variant === 'compact' ? 'min-w-0 text-xs font-normal tabular-nums' : 'space-y-3 text-sm tabular-nums'"
    >
        <p
            v-if="!data"
            class="text-fg-muted"
        >
            Übersicht nicht verfügbar
        </p>
        <p
            v-else-if="data.hits === 0"
            role="status"
        >
            Kein Fall erreicht die Trefferschwelle.
        </p>
        <p
            v-else-if="variant === 'compact'"
            class="text-xs"
            :title="compact"
        >
            {{ compact }}<br>{{ responses }}
        </p>
        <template v-else>
            <div class="entity-card grid gap-3 p-3 md:grid-cols-2 xl:grid-cols-4">
                <DFact label="Treffer">
                    {{ data.hits }}
                </DFact>
                <DFact label="Mit Empfehlung">
                    {{ data.withRecommendation ?? '–' }}
                </DFact>
                <DFact label="Therapie begonnen">
                    {{ data.therapyStarted ?? '–' }}
                </DFact>
                <DFact label="Auswertbar">
                    {{ data.evaluable ?? '–' }}
                </DFact>
                <DFact label="Ansprechen">
                    {{ data.responders ?? '–' }}
                </DFact>
            </div>
            <section
                v-if="data.bestResponse"
                :aria-labelledby="responseHeading"
            >
                <h2
                    :id="responseHeading"
                    class="section-label mt-2"
                >
                    Bestes Ansprechen
                </h2>
                <div
                    class="entity-card grid gap-3 p-3 md:grid-cols-2 xl:grid-cols-4"
                >
                    <DFact
                        v-for="(count, response) in data.bestResponse"
                        :key="response"
                        :label="response"
                    >
                        {{ count }}
                    </DFact>
                </div>
            </section>
        </template>
    </section>
</template>

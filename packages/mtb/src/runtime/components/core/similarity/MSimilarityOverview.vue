<script setup lang="ts">
import { mtbSimilarityOverviewSchema } from '@dnpm-dip/http-kit';
import type { Counts } from '@dnpm-dip/http-kit';
import { computed, useId } from 'vue';

const responseHeading = useId();
const props = withDefaults(defineProps<{
    overview: unknown,
    counts: Counts,
    variant?: 'compact' | 'full'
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

    return `${d.hits} Treffer: ${d.withRecommendation ?? '–'} mit Empfehlung · ${d.therapyStarted ?? '–'} mit begonnener Therapie · ${d.evaluable ?? '–'} mit Verlaufsdaten`;
});
const responses = computed(() => {
    const d = data.value;

    return `Bestes Ansprechen: ${['CR', 'PR', 'MR', 'SD', 'PD'].map((code) => `${code} ${d?.bestResponse?.[code as keyof typeof d.bestResponse] ?? '–'}`).join(' · ')} · objektives Ansprechen (CR/PR): ${d?.responders ?? '–'}`;
});
</script>
<template>
    <section
        v-if="overview !== null"
        aria-label="Trefferübersicht"
        data-testid="mtb-similarity-overview"
    >
        <p v-if="!data">
            Übersicht nicht verfügbar
        </p>
        <p v-else-if="data.hits === 0">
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
            <dl class="flex flex-wrap gap-4">
                <div><dt>Treffer</dt><dd>{{ data.hits }}</dd></div>
                <div><dt>Mit Empfehlung</dt><dd>{{ data.withRecommendation ?? '–' }}</dd></div>
                <div><dt>Therapie begonnen</dt><dd>{{ data.therapyStarted ?? '–' }}</dd></div>
                <div><dt>Auswertbar</dt><dd>{{ data.evaluable ?? '–' }}</dd></div>
                <div><dt>Ansprechen</dt><dd>{{ data.responders ?? '–' }}</dd></div>
            </dl>
            <section
                v-if="data.bestResponse"
                :aria-labelledby="responseHeading"
            >
                <h2
                    :id="responseHeading"
                    class="mt-2 text-sm text-fg-muted"
                >
                    Bestes Ansprechen
                </h2>
                <dl
                    class="flex flex-wrap gap-4"
                >
                    <div
                        v-for="(count, response) in data.bestResponse"
                        :key="response"
                    >
                        <dt>{{ response }}</dt><dd>{{ count }}</dd>
                    </div>
                </dl>
            </section>
        </template>
    </section>
</template>

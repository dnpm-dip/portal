<script setup lang="ts">
import { mtbSimilarityOverviewSchema } from '@dnpm-dip/http-kit';
import type { Counts } from '@dnpm-dip/http-kit';
import { computed } from 'vue';

const props = defineProps<{ overview: unknown, counts: Counts }>();
const data = computed(() => {
    const parsed = mtbSimilarityOverviewSchema.safeParse(props.overview);

    return parsed.success ? parsed.data : null;
});
</script>
<template>
    <section aria-label="Trefferübersicht">
        <p v-if="!data">
            Übersicht nicht verfügbar
        </p>
        <p v-else-if="data.hits === 0">
            Keine Treffer
        </p>
        <template v-else>
            <dl class="flex flex-wrap gap-4">
                <div><dt>Treffer</dt><dd>{{ data.hits }}</dd></div>
                <div><dt>Mit Empfehlung</dt><dd>{{ data.withRecommendation ?? '–' }}</dd></div>
                <div><dt>Therapie begonnen</dt><dd>{{ data.therapyStarted ?? '–' }}</dd></div>
                <div><dt>Auswertbar</dt><dd>{{ data.evaluable ?? '–' }}</dd></div>
                <div><dt>Ansprechen</dt><dd>{{ data.responders ?? '–' }}</dd></div>
            </dl>
            <dl
                v-if="data.bestResponse"
                class="mt-2 flex flex-wrap gap-4"
                aria-label="Bestes Ansprechen"
            >
                <div
                    v-for="(count, response) in data.bestResponse"
                    :key="response"
                >
                    <dt>{{ response }}</dt><dd>{{ count }}</dd>
                </div>
            </dl>
        </template>
    </section>
</template>

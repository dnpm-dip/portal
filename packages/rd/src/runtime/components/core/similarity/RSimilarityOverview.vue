<script setup lang="ts">
import { rdSimilarityOverviewSchema } from '../../../domains/similarity/schemas';
import { DFact } from '@dnpm-dip/vue';
import { computed } from 'vue';

const props = withDefaults(defineProps<{
    overview : unknown,
    variant? : 'compact' | 'full'
}>(), { variant: 'full' });
const data = computed(() => {
    const parsed = rdSimilarityOverviewSchema.safeParse(props.overview);

    return parsed.success ? parsed.data : null;
});
const compact = computed(() => {
    const d = data.value;

    if (!d) {
        return '';
    }

    const values = [`Treffer: ${d.hits}`];

    if (d.byVerificationStatus) {
        const status = d.byVerificationStatus;
        const counts = [];

        counts.push(`Bestätigt: ${status.confirmed}`);
        counts.push(`Teilweise bestätigt: ${status.partial}`);
        counts.push(`Vorläufig: ${status.provisional}`);
        counts.push(`Nicht bestätigt: ${status.unconfirmed}`);
        values.push(`Verifikationsstatus: ${counts.join(', ')}`);
    }

    if (d.topDiagnoses?.length) {
        const diagnoses = d.topDiagnoses.map((item) => `${item.code.code} – ${item.code.display}: ${item.count}`);

        values.push(`Häufigste Diagnosen: ${diagnoses.join(', ')}`);
    }

    if (d.topGenes?.length) {
        const genes = d.topGenes.map((item) => `${item.gene}: ${item.count}`);

        values.push(`Häufigste Gene: ${genes.join(', ')}`);
    }

    return values.join(' · ');
});
</script>
<template>
    <section
        v-if="overview !== null"
        :class="variant === 'compact' ? 'min-w-0 text-xs font-normal tabular-nums' : 'space-y-3 text-sm tabular-nums'"
        aria-label="Ergebnisübersicht"
        data-testid="rd-similarity-overview"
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
            {{ compact }}
        </p>
        <template v-else>
            <div
                role="group"
                class="entity-card grid gap-3 p-3 md:grid-cols-2 xl:grid-cols-4"
                aria-label="Ergebnisübersicht"
            >
                <DFact label="Treffer">
                    {{ data.hits }}
                </DFact>
                <DFact label="Verifikationsstatus">
                    <dl v-if="data.byVerificationStatus">
                        <dt>Bestätigt</dt><dd>{{ data.byVerificationStatus.confirmed }}</dd>
                        <dt>Teilweise bestätigt</dt><dd>{{ data.byVerificationStatus.partial }}</dd>
                        <dt>Vorläufig</dt><dd>{{ data.byVerificationStatus.provisional }}</dd>
                        <dt>Nicht bestätigt</dt><dd>{{ data.byVerificationStatus.unconfirmed }}</dd>
                    </dl>
                    <span v-else>–</span>
                </DFact>
                <DFact label="Häufigste Diagnosen">
                    <ul v-if="data.topDiagnoses?.length">
                        <li
                            v-for="item in data.topDiagnoses"
                            :key="item.code.code"
                        >
                            {{ item.code.code }} – {{ item.code.display }}: {{ item.count }}
                        </li>
                    </ul>
                    <span v-else>–</span>
                </DFact>
                <DFact label="Häufigste Gene">
                    <ul v-if="data.topGenes?.length">
                        <li
                            v-for="item in data.topGenes"
                            :key="item.gene"
                        >
                            {{ item.gene }}: {{ item.count }}
                        </li>
                    </ul>
                    <span v-else>–</span>
                </DFact>
            </div>
        </template>
    </section>
</template>

<script setup lang="ts">
import { rdSimilarityOverviewSchema } from '../../../domains/similarity/schemas';
import { DFact } from '@dnpm-dip/vue';
import { computed } from 'vue';

const props = withDefaults(defineProps<{
    overview: unknown,

    variant?: 'compact' | 'full'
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

    return [
        ['Treffer', d.hits],
        ['Verifikationsstatus', d.byVerificationStatus ? `Bestätigt: ${d.byVerificationStatus.confirmed}, Teilweise bestätigt: ${d.byVerificationStatus.partial}, Vorläufig: ${d.byVerificationStatus.provisional}, Nicht bestätigt: ${d.byVerificationStatus.unconfirmed}` : null],
        ['Häufigste Diagnosen', d.topDiagnoses?.map((i) => `${i.code.code} – ${i.code.display}: ${i.count}`).join(', ') || null],
        ['Häufigste Gene', d.topGenes?.map((i) => `${i.gene}: ${i.count}`).join(', ') || null],
    ].filter(([, value]) => value !== null).map(([label, value]) => `${label}: ${value ?? '–'}`).join(' · ');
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
            <DFact label="Treffer">
                {{ data.hits }}
            </DFact>
            <div
                role="group"
                class="grid gap-3 md:grid-cols-2"
                aria-label="Trefferübersicht"
            >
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

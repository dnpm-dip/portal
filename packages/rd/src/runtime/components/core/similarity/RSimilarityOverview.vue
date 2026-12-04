<script setup lang="ts">
import { rdSimilarityOverviewSchema } from '@dnpm-dip/http-kit';
import type { Counts } from '@dnpm-dip/http-kit';
import { DFact } from '@dnpm-dip/vue';
import { computed } from 'vue';

const props = defineProps<{ overview: unknown, counts: Counts }>();
const data = computed(() => {
    const parsed = rdSimilarityOverviewSchema.safeParse(props.overview);

    return parsed.success ? parsed.data : null;
});
</script>
<template>
    <section
        class="entity-card space-y-3 p-4"
        aria-label="Ergebnisübersicht"
    >
        <div class="flex flex-wrap gap-4">
            <DFact label="Geprüft">
                {{ counts.checked }}
            </DFact>
            <DFact label="Geeignet">
                {{ counts.eligible ?? '–' }}
            </DFact>
            <DFact label="Zurückgegeben">
                {{ counts.returned }}
            </DFact>
        </div>
        <p
            v-if="!data"
            class="text-fg-muted"
        >
            Übersicht nicht verfügbar
        </p>
        <template v-else>
            <DFact label="Treffer">
                {{ data.hits }}
            </DFact>
            <p
                v-if="data.hits === 0"
                role="status"
            >
                Keine Treffer
            </p>
            <div
                v-else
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

<script lang="ts">
import { DFact } from '@dnpm-dip/vue';
import { VCButton } from '@vuecs/button';
import { VCIcon } from '@vuecs/icon';
import {
    type PropType,
    computed,
    defineComponent,
    onBeforeUnmount,
    onMounted,
    ref,
    resolveComponent,
} from 'vue';
import type { IQueryCard } from '../shared/types';

export default defineComponent({
    components: {
        DFact,
        VCButton,
        VCIcon,
    },
    props: {
        card: {
            type: Object as PropType<IQueryCard>,
            required: true,
        },
    },
    setup(props) {
        const NuxtLink = resolveComponent('NuxtLink');
        const now = ref(Date.now());
        let timer: ReturnType<typeof setInterval> | undefined;
        const expired = computed(() => {
            const expiresAt = Date.parse(props.card.expiresAt);

            return Number.isFinite(expiresAt) && expiresAt <= now.value;
        });

        onMounted(() => {
            timer = setInterval(() => {
                now.value = Date.now();
            }, 1000);
        });
        onBeforeUnmount(() => {
            if (timer) {
                clearInterval(timer);
            }
        });

        const formatCount = (value: number) => value.toLocaleString('de-DE');

        return {
            NuxtLink,
            expired,
            formatCount,
        };
    },
});
</script>
<template>
    <article class="entity-card">
        <h6 class="section-label">
            <VCIcon name="fa6-solid:magnifying-glass-chart" />
            Abfrage
        </h6>
        <p class="mb-3">
            {{ card.statement }}
        </p>
        <div
            v-if="card.criteria.length > 0"
            class="mb-3 flex flex-col gap-2"
        >
            <DFact
                v-for="criterion in card.criteria"
                :key="criterion.label"
                :label="criterion.label"
            >
                <span class="flex flex-wrap items-center gap-1">
                    <template
                        v-for="(value, index) in criterion.values"
                        :key="`${value}-${index}`"
                    >
                        <span
                            v-if="index > 0"
                            class="text-xs text-fg-muted"
                        >
                            {{ criterion.operator === 'and' ? 'und' : 'oder' }}
                        </span>
                        <span class="inline-flex rounded-full border border-border bg-bg px-2 py-0.5 text-xs">
                            {{ value }}
                        </span>
                    </template>
                </span>
            </DFact>
        </div>
        <div class="mb-3 flex flex-wrap gap-4">
            <DFact label="Treffer">
                {{ formatCount(card.count) }}
            </DFact>
            <DFact
                v-if="card.total !== undefined"
                :label="card.useCase === 'rd' ? 'Fälle insgesamt' : 'Patienten insgesamt'"
            >
                {{ formatCount(card.total) }}
            </DFact>
        </div>
        <p
            v-if="card.url && expired"
            class="mb-0 text-sm text-fg-muted"
        >
            Die Abfrage-Sitzung ist abgelaufen. Stellen Sie die Frage erneut, um sie neu anzulegen.
        </p>
        <VCButton
            v-else-if="card.url"
            :as="NuxtLink"
            :to="card.url"
            size="sm"
            color="primary"
        >
            <VCIcon name="fa6-solid:arrow-up-right-from-square" />
            Im Abfragebereich öffnen
        </VCButton>
        <p
            v-else
            class="mb-0 text-sm text-fg-muted"
        >
            Keine Treffer – es wurde keine Abfrage angelegt.
        </p>
    </article>
</template>

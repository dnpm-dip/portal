<script setup lang="ts">
import type {
    Counts,
    MetricDescriptor,
    ParameterSpec,
} from '@dnpm-dip/http-kit';

defineProps<{
    counts? : Counts,
    filters? : ParameterSpec[],
    parameters? : Record<string, unknown>,
    descriptor? : MetricDescriptor,
    reason? : string,
    status? : string,
    message? : string
}>();
</script>
<template>
    <section
        class="grid grid-cols-1 items-center gap-x-3 gap-y-1 text-xs sm:grid-cols-[auto_minmax(0,1fr)]"
    >
        <div
            aria-live="polite"
            class="contents"
        >
            <div class="col-span-full flex flex-wrap items-center gap-x-3 gap-y-1">
                <p
                    v-if="filters?.some((f) => f.kind === 'BOOLEAN' && parameters?.[f.id] === false) &&
                        filters.some((f) => f.kind === 'BOOLEAN' && parameters?.[f.id] === true)"
                >
                    Durchsucht: {{ filters.filter((f) => f.kind === 'BOOLEAN' && parameters?.[f.id] === true).map((f) => f.label).join(' und ') }}
                </p>
                <p v-if="counts">
                    {{ counts.checked }} Fälle geprüft, davon {{ counts.eligible ?? '–' }} vergleichbar · {{ counts.returned }} angezeigt
                </p>
                <p
                    v-if="counts && descriptor"
                    class="flex flex-wrap gap-2"
                >
                    <span
                        v-for="label in descriptor.labels.filter((l) => counts?.byLabel?.[l.id] !== 0)"
                        :key="label.id"
                    >
                        {{ label.symbol }} {{ label.text }}: {{ counts.byLabel?.[label.id] ?? '–' }}
                    </span>
                </p>
            </div>
            <p
                v-if="status === 'loading' || status === 'requerying'"
                role="status"
                class="col-start-1 row-start-3 h-4 min-w-0 overflow-hidden whitespace-nowrap sm:col-start-2 sm:row-start-2"
            >
                {{ status === 'loading' ? 'Ähnliche Patienten werden gesucht …' : 'Ergebnis wird aktualisiert …' }}
            </p>
            <p
                v-else
                class="col-start-1 row-start-3 h-4 min-w-0 overflow-hidden whitespace-nowrap sm:col-start-2 sm:row-start-2"
                :title="reason"
            >
                {{ reason }}
            </p>
            <p
                v-if="message"
                role="alert"
                class="col-span-full"
            >
                {{ message }}
            </p>
        </div>
        <div class="col-start-1 row-start-2">
            <slot />
        </div>
    </section>
</template>

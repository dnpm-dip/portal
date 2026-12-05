<script setup lang="ts">
import type {
    Counts,
    MetricDescriptor,
    ParameterSpec,
    Warning,
} from '@dnpm-dip/http-kit';

defineProps<{
    counts?: Counts,
    filters?: ParameterSpec[],
    parameters?: Record<string, unknown>,
    descriptor?: MetricDescriptor,
    warnings: Warning[],
    reason?: string,
    status?: string,
    message?: string
}>();
</script>
<template>
    <section
        class="similarity-status text-xs"
    >
        <div
            aria-live="polite"
            class="contents"
        >
            <div class="status-counts flex flex-wrap items-center gap-x-3 gap-y-1">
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
                class="status-feedback"
            >
                {{ status === 'loading' ? 'Ähnliche Patienten werden gesucht …' : 'Ergebnis wird aktualisiert …' }}
            </p>
            <p
                v-else
                class="status-feedback"
                :title="reason"
            >
                {{ reason }}
            </p>
            <p
                v-if="message"
                role="alert"
                class="status-message"
            >
                {{ message }}
            </p>
        </div>
        <div class="status-controls">
            <slot />
        </div>
    </section>
</template>
<style scoped>
.similarity-status { display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: center; gap: 0.25rem 0.75rem; }
.status-counts, .status-message { grid-column: 1 / -1; }
.status-controls { grid-column: 1; grid-row: 2; }
.status-feedback { grid-column: 2; grid-row: 2; min-width: 0; height: 1rem; overflow: hidden; white-space: nowrap; }
@media (max-width: 639px) {
    .similarity-status { grid-template-columns: minmax(0, 1fr); }
    .status-controls { grid-column: 1; grid-row: 2; }
    .status-feedback { grid-column: 1; grid-row: 3; }
}
</style>

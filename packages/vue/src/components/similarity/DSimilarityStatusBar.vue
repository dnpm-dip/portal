<script setup lang="ts">
import type { Counts, MetricDescriptor, Warning } from '@dnpm-dip/http-kit';

defineProps<{
    counts?: Counts,
    descriptor?: MetricDescriptor,
    warnings: Warning[],
    reason?: string,
    status?: string,
    message?: string
}>();
</script>
<template>
    <section
        class="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs"
    >
        <div
            aria-live="polite"
            class="flex flex-wrap items-center gap-x-3 gap-y-1"
        >
            <p v-if="counts">
                Geprüft: {{ counts.checked }} · Vergleichbar: {{ counts.eligible ?? '–' }} · Angezeigt: {{ counts.returned }}
            </p>
            <p
                v-if="counts && descriptor"
                class="flex flex-wrap gap-2"
            >
                <span
                    v-for="label in descriptor.labels"
                    :key="label.id"
                >
                    {{ label.symbol }} {{ label.text }}: {{ counts.byLabel?.[label.id] ?? '–' }}
                </span>
            </p>
            <p
                v-if="status === 'loading' || status === 'requerying'"
                role="status"
            >
                {{ status === 'loading' ? 'Wird geladen …' : 'Wird berechnet …' }}
            </p>
            <p v-else>
                {{ reason }}
            </p>
            <p
                v-if="message"
                role="alert"
            >
                {{ message }}
            </p>
            <div
                v-for="warning in warnings"
                :key="warning.code"
                class="rounded border border-border p-2"
            >
                ⚠ {{ warning.text }}<ul v-if="warning.items.length">
                    <li
                        v-for="item in warning.items"
                        :key="item"
                    >
                        {{ item }}
                    </li>
                </ul>
            </div>
        </div>
        <slot />
    </section>
</template>

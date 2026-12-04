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
        aria-live="polite"
        class="space-y-2 text-sm"
    >
        <p v-if="counts">
            Geprüft: {{ counts.checked }} · Vergleichbar: {{ counts.eligible ?? '–' }} · Angezeigt: {{ counts.returned }}
        </p>
        <p
            v-if="counts && descriptor"
            class="flex flex-wrap gap-3"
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
            Wird berechnet …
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
    </section>
</template>

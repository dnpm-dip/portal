<script setup lang="ts">
import type { MetricDescriptor } from '@dnpm-dip/http-kit';

defineProps<{ metrics: MetricDescriptor[], value: string }>();

const emit = defineEmits<{ 'update:value': [id: string] }>();
</script>
<template>
    <label
        v-if="metrics.length > 1"
        class="flex flex-col gap-1"
    >
        Metrik
        <select
            class="rounded border border-border bg-bg p-2"
            :value="value"
            @change="emit('update:value', ($event.target as HTMLSelectElement).value)"
        >
            <option
                v-for="metric in metrics"
                :key="metric.id"
                :value="metric.id"
            >{{ metric.label }}</option>
        </select>
        <span
            class="line-clamp-2 text-sm text-fg-muted"
            :title="metrics.find(m => m.id === value)?.description ?? undefined"
        >{{ metrics.find(m => m.id === value)?.description }}</span>
    </label>
</template>

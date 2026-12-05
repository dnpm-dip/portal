<script setup lang="ts">
import { VCFormSelect } from '@vuecs/forms';
import type { MetricDescriptor } from '@dnpm-dip/http-kit';

defineProps<{ metrics : MetricDescriptor[], value : string }>();

const emit = defineEmits<{ 'update:value' : [id : string] }>();
</script>
<template>
    <label
        v-if="metrics.length > 1"
        class="flex flex-col gap-1"
    >
        Metrik
        <VCFormSelect
            aria-label="Metrik"
            :model-value="value"
            :options="metrics.map(metric => ({ value: metric.id, label: metric.label }))"
            @update:model-value="emit('update:value', String($event))"
        />
        <span
            class="line-clamp-2 text-sm text-fg-muted"
            :title="metrics.find(m => m.id === value)?.description ?? undefined"
        >{{ metrics.find(m => m.id === value)?.description }}</span>
    </label>
</template>

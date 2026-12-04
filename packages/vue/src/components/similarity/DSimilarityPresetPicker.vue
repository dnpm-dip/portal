<script setup lang="ts">
import type { MetricDescriptor } from '@dnpm-dip/http-kit';
import { VCButton } from '@vuecs/button';

defineProps<{
    descriptor: MetricDescriptor,
    value: string,
    customised?: boolean
}>();

const emit = defineEmits<{ 'update:value': [id: string] }>();
</script>
<template>
    <div
        class="flex flex-wrap items-center gap-2"
        aria-label="Profile"
    >
        <VCButton
            v-for="preset in descriptor.presets"
            :key="preset.id"
            color="neutral"
            variant="soft"
            size="sm"
            :aria-pressed="value === preset.id"
            @click="emit('update:value', preset.id)"
        >
            {{ preset.label }}
        </VCButton>
        <span
            v-if="customised"
            class="rounded-full border border-border px-2 text-sm"
        >angepasst</span>
    </div>
</template>

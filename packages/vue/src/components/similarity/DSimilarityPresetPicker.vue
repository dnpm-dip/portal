<script setup lang="ts">
import type { MetricDescriptor } from '@dnpm-dip/http-kit';
import { VCIcon } from '@vuecs/icon';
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
        role="group"
        aria-label="Vorgaben"
    >
        <VCButton
            v-for="preset in descriptor.presets"
            :key="preset.id"
            :color="value === preset.id ? 'primary' : 'neutral'"
            :variant="value === preset.id ? 'solid' : 'soft'"
            :class="{ 'font-semibold': value === preset.id }"
            size="sm"
            :aria-pressed="value === preset.id"
            @click="emit('update:value', preset.id)"
        >
            <VCIcon
                v-if="value === preset.id"
                name="fa6-solid:check"
                aria-hidden="true"
            />
            {{ preset.label }}
        </VCButton>
        <span
            v-if="customised"
            class="rounded-full border border-border px-2 text-sm"
        >angepasst</span>
    </div>
</template>

<script setup lang="ts">
import type { ParameterSpec } from '@dnpm-dip/http-kit';

defineProps<{
    spec: ParameterSpec,
    value: unknown,
    disabled?: boolean
}>();

const emit = defineEmits<{ 'update:value': [value: boolean] }>();
</script>
<template>
    <label
        class="flex items-center gap-2 text-sm"
        :title="spec.description ?? undefined"
    >
        <input
            type="checkbox"
            :checked="value === true"
            :disabled="disabled"
            @change="emit('update:value', ($event.target as HTMLInputElement).checked)"
        >
        {{ spec.label }}
    </label>
</template>

<script setup lang="ts">
import type { ParameterSpec } from '@dnpm-dip/http-kit';

defineProps<{
    spec: ParameterSpec,
    value: unknown,
    disabled?: boolean
}>();

const emit = defineEmits<{ 'update:value': [value: number] }>();
function change(event: Event, spec: ParameterSpec) {
    const input = event.target as HTMLInputElement;

    if (!input.validity.valid || input.value === '') {
        return;
    }

    emit('update:value', Math.max(spec.min ?? -Infinity, Math.min(spec.max ?? Infinity, Number(input.value))));
}
</script>
<template>
    <label
        class="flex flex-col gap-1 text-sm"
        :title="spec.description ?? undefined"
    >
        {{ spec.label }} {{ spec.unit ?? '' }}
        <input
            class="rounded border border-border bg-bg p-1"
            type="number"
            :value="value"
            :disabled="disabled"
            :min="spec.min ?? undefined"
            :max="spec.max ?? undefined"
            :step="spec.step ?? (spec.kind === 'INTEGER' ? 1 : 'any')"
            @change="change($event, spec)"
        >
    </label>
</template>

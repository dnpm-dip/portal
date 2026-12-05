<script setup lang="ts">
import { VCFormCheckbox } from '@vuecs/forms';
import type { ParameterSpec } from '@dnpm-dip/http-kit';

defineProps<{
    spec : ParameterSpec,
    value : unknown,
    disabled? : boolean
}>();

const emit = defineEmits<{ 'update:value' : [value : boolean] }>();
</script>
<template>
    <VCFormCheckbox
        :model-value="value === true"
        :disabled="disabled"
        :label-content="spec.label"
        :title="spec.description ?? undefined"
        @update:model-value="emit('update:value', $event === true)"
    />
</template>

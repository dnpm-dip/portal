<script setup lang="ts">
import type { Label } from '@dnpm-dip/http-kit';

defineProps<{ label?: Label }>();
</script>
<template>
    <span
        v-if="label"
        :data-tone="label.tone"
        class="font-semibold"
    >{{ label.symbol ? `${label.symbol} ` : '' }}{{ label.text }}</span>
    <span v-else>–</span>
</template>
<style scoped>
[data-tone="LOW"] { color: var(--vc-color-fg-muted); }
[data-tone="MEDIUM"] { color: color-mix(in srgb, var(--vc-color-fg) 75%, var(--vc-color-warning-600)); }
[data-tone="HIGH"] { color: color-mix(in srgb, var(--vc-color-fg) 75%, var(--vc-color-success-600)); }
</style>

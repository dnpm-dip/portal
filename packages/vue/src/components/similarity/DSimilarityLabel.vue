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
[data-tone="MEDIUM"] { color: var(--vc-color-warning-600); }
[data-tone="HIGH"] { color: var(--vc-color-success-600); }
</style>

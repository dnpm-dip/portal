<script setup lang="ts">
import { toneClass } from './utils';
import type { Label } from '@dnpm-dip/http-kit';

defineProps<{ label? : Label }>();
</script>
<template>
    <span
        v-if="label"
        :data-tone="label.tone"
        class="rounded-full px-2 py-0.5 font-semibold"
        :class="toneClass(label.tone)"
    >{{ label.symbol ? `${label.symbol} ` : '' }}{{ label.text }}</span>
    <span v-else>–</span>
</template>

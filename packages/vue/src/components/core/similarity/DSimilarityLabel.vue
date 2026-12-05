<script setup lang="ts">
import { toneClass } from './utils';
import type { Label } from '@dnpm-dip/http-kit';

withDefaults(defineProps<{ label? : Label, size? : 'sm' | 'xs' }>(), { size: 'sm' });
</script>
<template>
    <span
        v-if="label"
        :data-tone="label.tone"
        class="inline-flex shrink-0 items-center whitespace-nowrap rounded-full px-2 py-0.5"
        :class="[toneClass(label.tone), size === 'xs' ? 'text-xs' : 'text-sm',
                 ['HIGH', 'MEDIUM', 'LOW'].includes(label.tone) ? 'font-semibold' : 'font-normal']"
    >{{ label.symbol ? `${label.symbol} ` : '' }}{{ label.text }}</span>
    <span v-else>–</span>
</template>

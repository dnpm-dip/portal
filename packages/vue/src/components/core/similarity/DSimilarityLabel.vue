<script setup lang="ts">
import { toneClass } from './utils';
import type { Label } from '@dnpm-dip/http-kit';

defineProps<{ label? : Label, noun? : boolean }>();
</script>
<template>
    <span
        v-if="label"
        :data-tone="label.tone"
        class="inline-block shrink-0 whitespace-nowrap rounded-full px-1.5 text-xs"
        :class="[toneClass(label.tone), ['HIGH', 'MEDIUM', 'LOW'].includes(label.tone) ? 'font-semibold' : 'font-normal']"
    ><span
        v-if="label.symbol"
        aria-hidden="true"
    >{{ `${label.symbol} ` }}</span>{{ noun ? `Übereinstimmung ${label.text}` : label.text }}</span>
    <span v-else>–</span>
</template>

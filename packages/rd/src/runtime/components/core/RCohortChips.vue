<script setup lang="ts">
import type { Coding } from '@dnpm-dip/http-kit';
import { computed } from 'vue';

const props = defineProps<{
    items: Coding[],
    source?: Coding
}>();

const ordered = computed(() => {
    const { source } = props;

    if (!source) {
        return props.items;
    }

    return [source, ...props.items.filter((item) => item.code !== source.code)];
});
</script>
<template>
    <span class="inline-flex flex-wrap items-center gap-1">
        <span
            v-for="item in ordered"
            :key="item.code"
            class="rounded-full border border-border bg-bg px-2 py-0.5 text-xs"
            :class="{ 'font-semibold': item.code === source?.code }"
            :title="item.code === source?.code ? `Quell-Kohorte (${item.code})` : item.code"
            data-cohort-chip
        >{{ item.display || item.code }}<span
            v-if="item.code === source?.code"
            class="sr-only"
        > (Quell-Kohorte)</span></span>
    </span>
</template>

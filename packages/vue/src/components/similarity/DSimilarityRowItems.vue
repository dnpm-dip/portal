<script setup lang="ts">
import type { RowItems } from '@dnpm-dip/http-kit';
import {
    computed,
    nextTick,
    onMounted,
    onUnmounted,
    ref,
    watch,
} from 'vue';

const props = defineProps<{ items: RowItems[] }>();
const collections = computed(() => props.items.flatMap((items) => [
    items.matches.map((m) => ({
        tone: m.tone,
        text: `${m.display ?? '–'}${m.relation ? ` · ${m.relation}` : ''}`,
    })),
    items.facts.map((f) => ({
        tone: 'NONE',
        text: `${f.label}: ${f.query ?? '–'} / ${f.candidate ?? '–'}`,
    })),
    items.notes.map((n) => ({ tone: n.tone, text: n.text })),
]));
const container = ref<HTMLElement>();
const visibleCount = ref(Infinity);
const counterMeasure = ref<HTMLElement>();
let observer: ResizeObserver | undefined;
function measure() {
    if (!container.value?.clientWidth) {
        return;
    }

    const chips = [...container.value.querySelectorAll<HTMLElement>('[data-chip]')];
    const available = container.value.clientWidth;
    const widths = chips.map((chip) => chip.getBoundingClientRect().width);

    const totalWidth = widths.reduce((sum, width) => sum + width, 0) + Math.max(0, widths.length - 1) * 4;

    if (totalWidth <= available) {
        visibleCount.value = chips.length;

        return;
    }

    let used = 0;
    let count = 0;

    for (const [index, width] of widths.entries()) {
        const remaining = chips.length - index - 1;

        if (counterMeasure.value) {
            counterMeasure.value.textContent = `+${remaining}`;
        }

        const reserve = remaining ? (counterMeasure.value?.getBoundingClientRect().width ?? 0) + 4 : 0;

        used += width + (index ? 4 : 0);

        if (used + reserve <= available) {
            count = index + 1;
        }
    }

    visibleCount.value = count;
}
onMounted(() => {
    if (typeof ResizeObserver !== 'undefined' && container.value) {
        observer = new ResizeObserver(measure); observer.observe(container.value);
    }

    measure();
});
onUnmounted(() => observer?.disconnect());
watch(collections, async () => {
    await nextTick(); measure();
});

function hiddenInRow(collection: number, index: number) {
    return collections.value.slice(0, collection).reduce((sum, entries) => sum + entries.length, 0) + index >= visibleCount.value;
}
function marker(tone: string) {
    if (tone === 'CONFLICT') {
        return '⚠ Widerspruch: ';
    }

    if (tone === 'WARN') {
        return '⚠ Hinweis: ';
    }

    if (tone === 'EXACT') {
        return '= ';
    }

    if (tone === 'PARTIAL') {
        return '≈ ';
    }

    return '';
}
</script>
<template>
    <div
        ref="container"
        class="row-items flex gap-1 text-xs"
    >
        <template
            v-for="(items, collection) in collections"
            :key="collection"
        >
            <span
                v-for="(item, index) in items"
                :key="index"
                :class="['row-chip truncate rounded-full border border-border px-1 text-xs', { 'overflow-chip': hiddenInRow(collection, index) }]"
                data-chip
                :aria-hidden="hiddenInRow(collection, index) ? true : undefined"
                :data-tone="item.tone"
                :title="`${marker(item.tone)}${item.text}`"
            >{{ marker(item.tone) }}{{ item.text }}</span>
        </template>
        <template
            v-for="(items, collection) in collections"
            :key="`overflow-${collection}`"
        >
            <span
                v-for="(item, index) in items.filter((_, index) => hiddenInRow(collection, index))"
                :key="index"
                class="sr-only"
            >{{ marker(item.tone) }}{{ item.text }}</span>
        </template>
        <span
            ref="counterMeasure"
            class="overflow-chip"
            aria-hidden="true"
        >+{{ collections.flat().length }}</span>
        <span
            v-if="collections.flat().length > visibleCount"
            class="shrink-0"
        >+{{ collections.flat().length - visibleCount }}</span>
    </div>
</template>
<style scoped>
.row-items { position: relative; overflow: hidden; min-height: 1.25rem; white-space: nowrap; }
.row-chip { flex: 0 0 auto; max-width: min(22rem, 100%); }
.overflow-chip { position: absolute; visibility: hidden; pointer-events: none; }

[data-tone="EXACT"] { color: color-mix(in srgb, var(--vc-color-fg) 75%, var(--vc-color-success-600)); }
[data-tone="PARTIAL"], [data-tone="WARN"] { color: color-mix(in srgb, var(--vc-color-fg) 75%, var(--vc-color-warning-600)); }
[data-tone="CONFLICT"] { color: color-mix(in srgb, var(--vc-color-fg) 75%, var(--vc-color-error-600)); }
</style>

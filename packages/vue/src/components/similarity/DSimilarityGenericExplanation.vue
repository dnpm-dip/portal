<script setup lang="ts">
import type { Explanation } from '@dnpm-dip/http-kit';
import {
    computed,
    nextTick,
    onMounted,
    onUnmounted,
    ref,
    watch,
} from 'vue';

const props = defineProps<{
    explanation: Explanation,
    rowMode?: boolean,
    nested?: boolean
}>();
function feature(ref: { display: string, code: string | null } | null) {
    return ref ? `${ref.display}${ref.code !== null ? ` (${ref.code})` : ''}` : '–';
}
function score(value: number | null) {
    return value !== null ? `Wert: ${value.toFixed(3)}` : '';
}
const oneSided = computed(() => props.explanation.matches.filter((m) => !m.query || !m.candidate));
const collections = computed(() => [
    props.explanation.matches.filter((m) => props.rowMode ? m.inRow : props.nested || (m.query && m.candidate)).map((m) => ({
        group: m.group,
        tone: m.relation?.tone ?? 'NONE',
        text: props.rowMode ?
            `${m.query?.display ?? m.candidate?.display ?? '–'}${m.relation ?
                ` · ${m.relation.text}` : ''}` : `${feature(m.query)} / ${feature(m.candidate)}${m.relation ?
                ` · ${m.relation.text}` : ''}`,
        detail: props.rowMode ? '' : [m.query?.detail, m.candidate?.detail, score(m.score), m.relation?.level !== null && m.relation?.level !== undefined ? `Stufe ${m.relation.level}` : ''].filter(Boolean).join(' / '),
    })),
    props.explanation.facts.filter((f) => !props.rowMode || f.inRow).map((f) => ({
        group: f.group,
        tone: 'NONE',
        text: `${f.label}: ${f.query?.display ?? '–'} / ${f.candidate?.display ?? '–'}`,
        detail: props.rowMode ? '' : [score(f.score), f.used === false ? '(nicht gewertet)' : ''].filter(Boolean).join(' · '),
    })),
    props.explanation.notes.filter((n) => !props.rowMode || n.inRow).map((n) => ({
        group: n.group,
        tone: n.tone,
        text: n.text,
        detail: '',
    })),
]);
const container = ref<HTMLElement>();
const visibleCount = ref(Infinity);
const counterMeasure = ref<HTMLElement>();
let observer: ResizeObserver | undefined;
function measure() {
    if (!props.rowMode || !container.value?.clientWidth) {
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
    return props.rowMode && collections.value.slice(0, collection).reduce((sum, entries) => sum + entries.length, 0) + index >= visibleCount.value;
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
        :class="rowMode ? 'row-items flex gap-1 text-xs' : 'space-y-2'"
    >
        <template
            v-for="(items, collection) in collections"
            :key="collection"
        >
            <template
                v-for="(item, index) in items"
                :key="index"
            >
                <h4
                    v-if="!rowMode && item.group && (index === 0 || item.group !== items[index - 1]?.group)"
                    class="section-label w-full"
                >
                    {{ item.group }}
                </h4>
                <span
                    :class="[rowMode ? 'row-chip truncate rounded-full border border-border px-1 text-xs' : 'block text-sm',
                             { 'overflow-chip': hiddenInRow(collection, index) }]"
                    :data-chip="rowMode ? '' : undefined"
                    :data-tone="item.tone"
                    :title="rowMode ? `${marker(item.tone)}${item.text}` : undefined"
                >
                    {{ marker(item.tone) }}{{ item.text }} <span
                        v-if="item.detail"
                        class="text-fg-muted"
                    >{{ item.detail }}</span>
                </span>
            </template>
            <details v-if="collection === 0 && !rowMode && !nested && oneSided.length">
                <summary class="cursor-pointer text-sm">
                    nur bei einem Patienten: {{ oneSided.length }}
                </summary>
                <DSimilarityGenericExplanation
                    :explanation="{ matches: oneSided, facts: [], notes: [], extra: null }"
                    nested
                />
            </details>
        </template>
        <span
            v-if="rowMode"
            ref="counterMeasure"
            class="overflow-chip"
            aria-hidden="true"
        >+{{ collections.flat().length }}</span>
        <span
            v-if="rowMode && collections.flat().length > visibleCount"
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

<script setup lang="ts">
import type { Explanation } from '@dnpm-dip/http-kit';
import { computed } from 'vue';

const props = defineProps<{ explanation: Explanation, rowMode?: boolean }>();
function feature(ref: { display: string, code: string | null } | null) {
    return ref ? `${ref.display}${ref.code !== null ? ` (${ref.code})` : ''}` : '–';
}
function score(value: number | null) {
    return value !== null ? `Wert: ${value.toFixed(3)}` : '';
}
const collections = computed(() => [
    props.explanation.matches.filter((m) => !props.rowMode || m.inRow).map((m) => ({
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

    if (tone === 'INFO') {
        return 'ⓘ ';
    }

    return '';
}
</script>
<template>
    <div :class="rowMode ? 'flex flex-wrap gap-1' : 'space-y-2'">
        <template
            v-for="(items, collection) in collections"
            :key="collection"
        >
            <template
                v-for="(item, index) in items"
                :key="index"
            >
                <h4
                    v-if="item.group && (index === 0 || item.group !== items[index - 1]?.group)"
                    class="section-label w-full"
                >
                    {{ item.group }}
                </h4>
                <span
                    :class="rowMode ? 'rounded-full border border-border px-2 py-0.5 text-xs' : 'block text-sm'"
                    :data-tone="item.tone"
                >
                    {{ marker(item.tone) }}{{ item.text }} <span
                        v-if="item.detail"
                        class="text-fg-muted"
                    >{{ item.detail }}</span>
                </span>
            </template>
        </template>
    </div>
</template>
<style scoped>
[data-tone="EXACT"] { color: var(--vc-color-success-600); }
[data-tone="PARTIAL"], [data-tone="WARN"] { color: var(--vc-color-warning-600); }
[data-tone="CONFLICT"] { color: var(--vc-color-error-600); }
</style>

<script setup lang="ts">
import type { Explanation } from '@dnpm-dip/http-kit';
import { computed } from 'vue';

const props = defineProps<{
    explanation: Explanation,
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
    props.explanation.matches.filter((m) => props.nested || (m.query && m.candidate)).map((m) => ({
        group: m.group,
        tone: m.relation?.tone ?? 'NONE',
        text: `${feature(m.query)} / ${feature(m.candidate)}${m.relation ? ` · ${m.relation.text}` : ''}`,
        detail: [m.query?.detail, m.candidate?.detail, score(m.score), m.relation?.level !== null && m.relation?.level !== undefined ? `Stufe ${m.relation.level}` : ''].filter(Boolean).join(' / '),
    })),
    props.explanation.facts.map((f) => ({
        group: f.group,
        tone: 'NONE',
        text: `${f.label}: ${f.query?.display ?? '–'} / ${f.candidate?.display ?? '–'}`,
        detail: [score(f.score), f.used === false ? '(nicht gewertet)' : ''].filter(Boolean).join(' · '),
    })),
    props.explanation.notes.map((n) => ({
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

    return '';
}
</script>
<template>
    <div
        class="space-y-2"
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
                    v-if="item.group && (index === 0 || item.group !== items[index - 1]?.group)"
                    class="section-label w-full"
                >
                    {{ item.group }}
                </h4>
                <span
                    class="block text-sm"
                    :data-tone="item.tone"
                >
                    {{ marker(item.tone) }}{{ item.text }} <span
                        v-if="item.detail"
                        class="text-fg-muted"
                    >{{ item.detail }}</span>
                </span>
            </template>
            <details v-if="collection === 0 && !nested && oneSided.length">
                <summary class="cursor-pointer text-sm">
                    nur bei einem Patienten: {{ oneSided.length }}
                </summary>
                <DSimilarityGenericExplanation
                    :explanation="{ matches: oneSided, facts: [], notes: [], extra: null }"
                    nested
                />
            </details>
        </template>
    </div>
</template>
<style scoped>
[data-tone="EXACT"] { color: color-mix(in srgb, var(--vc-color-fg) 75%, var(--vc-color-success-600)); }
[data-tone="PARTIAL"], [data-tone="WARN"] { color: color-mix(in srgb, var(--vc-color-fg) 75%, var(--vc-color-warning-600)); }
[data-tone="CONFLICT"] { color: color-mix(in srgb, var(--vc-color-fg) 75%, var(--vc-color-error-600)); }
</style>

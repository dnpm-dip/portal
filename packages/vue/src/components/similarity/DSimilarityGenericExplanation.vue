<script setup lang="ts">
import type { Explanation } from '@dnpm-dip/http-kit';
import { computed } from 'vue';

const props = defineProps<{
    explanation: Explanation,
    nested?: boolean
}>();
function feature(ref: { display: string, code: string | null } | null) {
    return ref ? `${ref.display}${ref.code !== null && ref.code !== ref.display ? ` (${ref.code})` : ''}` : '–';
}
function score(value: number | null) {
    return value !== null ? `Teilwert ${value.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '';
}
const oneSided = computed(() => props.explanation.matches.filter((m) => !m.query || !m.candidate));
const collections = computed(() => [
    props.explanation.matches.filter((m) => props.nested || (m.query && m.candidate)).map((m) => ({
        group: m.group,
        tone: m.relation?.tone ?? 'NONE',
        text: `${feature(m.query)} / ${feature(m.candidate)}${m.relation ? ` · ${m.relation.text}` : ''}`,
        title: [score(m.score), m.relation?.level !== null && m.relation?.level !== undefined ? `Vergleichsstufe ${m.relation.level}` : ''].filter(Boolean).join(' · '),
        detail: [m.query?.detail, m.candidate?.detail].filter(Boolean).join(' / '),
    })),
    props.explanation.facts.map((f) => ({
        group: f.group,
        tone: 'NONE',
        text: `${f.label}: ${f.query?.display ?? '–'} / ${f.candidate?.display ?? '–'}`,
        title: score(f.score),
        detail: [f.used === false ? '(nicht gewertet)' : ''].filter(Boolean).join(' · '),
    })),
    props.explanation.notes.map((n) => ({
        group: n.group,
        tone: n.tone,
        text: n.text,
        title: '',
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
                    :title="item.title"
                >
                    {{ marker(item.tone) }}{{ item.text }} <span
                        v-if="item.detail"
                        class="text-fg-muted"
                    >{{ item.detail }}</span>
                </span>
            </template>
            <template v-if="collection === 0 && !nested">
                <details
                    v-for="side in (['query', 'candidate'] as const).filter((side) => oneSided.some((m) => m[side]))"
                    :key="side"
                    :open="oneSided.length <= 5"
                >
                    <summary class="cursor-pointer text-sm">
                        {{ side === 'query' ? 'Nur beim Indexpatienten' : 'Nur beim Vergleichsfall' }} ({{ oneSided.filter((m) => m[side]).length }})
                    </summary>
                    <template
                        v-for="(match, index) in oneSided.filter((m) => m[side])"
                        :key="index"
                    >
                        <h4
                            v-if="match.group && (index === 0 || match.group !== oneSided.filter((m) => m[side])[index - 1]?.group)"
                            class="section-label"
                        >
                            {{ match.group }}
                        </h4>
                        <p class="text-sm">
                            {{ feature(match[side]) }}
                        </p>
                    </template>
                </details>
            </template>
        </template>
    </div>
</template>
<style scoped>
[data-tone="EXACT"] { color: color-mix(in srgb, var(--vc-color-fg) 75%, var(--vc-color-success-600)); }
[data-tone="PARTIAL"], [data-tone="WARN"] { color: color-mix(in srgb, var(--vc-color-fg) 75%, var(--vc-color-warning-600)); }
[data-tone="CONFLICT"] { color: color-mix(in srgb, var(--vc-color-fg) 75%, var(--vc-color-error-600)); }
</style>

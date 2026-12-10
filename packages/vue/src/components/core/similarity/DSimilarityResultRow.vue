<script setup lang="ts">
import { shortId } from '@dnpm-dip/kit';
import { extend } from '@vuecs/core';
import {
    marker,
    markerSpeech,
    numberText,
    patientHref,
    scoreName,
    similarityFocus,
    toneClass,
} from './utils';
import type { CompactRow, MetricDescriptor } from '@dnpm-dip/http-kit';
import { computed, ref, useId } from 'vue';
import { VCButton } from '@vuecs/button';
import { VCIcon } from '@vuecs/icon';
import DSimilarityLabel from './DSimilarityLabel.vue';
import { similarityIcon } from './icons';
import type { SimilarityRowScope } from './types';

defineSlots<{ summary? : (scope : SimilarityRowScope) => unknown }>();

const props = withDefaults(defineProps<{
    descriptor : MetricDescriptor,
    row : CompactRow,
    useCase? : string,
    sortMode? : string,
    headingLevel? : 3 | 4
}>(), { headingLevel: 3 });
const emit = defineEmits<{ compare : [row : CompactRow] }>();
const id = useId();
// Matches beyond this many per criterion stay readable for screen readers and in the comparison dialog.
const MAX_VISIBLE_MATCHES = 3;
const reasonOpen = ref(false);
const code = computed(() => shortId(props.row.patientId));
const label = computed(() => props.descriptor.labels.find((l) => l.id === props.row.label));
const reason = computed(() => (props.row.rowItems?.notes ?? []).map((n) => `${marker(n.tone)}${n.text}`).join(' · '));
const modalities = computed(() => props.descriptor.modalities.map((m) => {
    const score = props.row.modalities.find((s) => s.modality === m.id);

    return {
        ...m,
        score,
        weighted: props.descriptor.aggregation.kind !== 'WEIGHTED_SUM' || (score?.w ?? score?.step ?? 0) > 0,
        items: score?.rowItems ?? {
            matches: [],
            facts: [],
            notes: [],
        },
    };
}));
type Modality = typeof modalities.value[number];
const weighted = computed(() => modalities.value.filter((m) => m.weighted && m.score));
const rowFacts = computed(() => [
    ...(props.row.rowItems?.matches ?? []).map((m) => ({
        tone: m.tone,
        text: `${m.display ?? '–'}${m.relation ? ` · ${m.relation}` : ''}`,
    })),
    ...(props.row.rowItems?.facts ?? []).map((f) => ({ tone: 'NONE', text: `${f.label}: ${f.query ?? '–'} / ${f.candidate ?? '–'}` })),
]);
const scoreLabel = computed(() => scoreName(props.descriptor.aggregation.kind));
const scoreTitle = computed(() => `${scoreLabel.value}${props.descriptor.aggregation.kind === 'WEIGHTED_SUM' ? ': gewichtete Summe der Kriterien, 0 bis 1' : ''}; ${
    props.sortMode === 'SCORE' ? 'bestimmt die Reihenfolge' : 'ordnet nur innerhalb einer Stufe'}`);

function glyph(tone : string) {
    return tone === 'EXACT' || tone === 'PARTIAL';
}
function scoreText(score : number) {
    return props.descriptor.modalityScale.kind === 'PERCENTILE' ? `${numberText(score, 1)} %` : numberText(score);
}
function valueText(modality : Modality) {
    let value = 'nicht vergleichbar';

    if (modality.score?.assessable) {
        value = modality.score.s === null ? 'nicht bewertet' : scoreText(modality.score.s);
    }

    return modality.weighted ? value : `${value}, nicht gewichtet`;
}
function hiddenMatches(modality : Modality) {
    return modality.items.matches.slice(MAX_VISIBLE_MATCHES)
        .map((m) => `${marker(m.tone)}${m.display ?? '–'}${m.relation ? ` · ${m.relation}` : ''}`).join('; ');
}
function hasItems(modality : Modality) {
    return modality.items.matches.length + modality.items.facts.length + modality.items.notes.length > 0;
}
function barTitle(modality : Modality) {
    const contribution = modality.score?.contribution;

    return `${modality.label}: ${valueText(modality)}${contribution ? ` · Beitrag zur Reihenfolge ${numberText(contribution)}` : ''}`;
}
</script>
<template>
    <article
        class="min-w-0 border-b border-border px-3 py-2 text-sm"
        :aria-labelledby="`${id}-heading`"
    >
        <div class="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
            <component
                :is="`h${headingLevel}`"
                :id="`${id}-heading`"
                class="m-0 flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-sm font-normal"
            >
                <span class="w-5 shrink-0 text-right text-xs tabular-nums text-fg-muted"><span class="sr-only">Rang </span>{{ row.rank }}</span>
                <span
                    class="shrink-0 font-mono text-xs font-bold"
                    :title="`Pseudonym ${row.patientId}`"
                ><span class="sr-only">Kurzkennung </span>{{ code }}</span>
                <DSimilarityLabel
                    class="font-semibold"
                    :label="label"
                    noun
                    :title="reason || undefined"
                />
            </component>
            <button
                v-if="reason"
                type="button"
                :class="similarityFocus"
                class="-ms-2 shrink-0 rounded-sm px-0.5 text-xs text-fg-muted hover:text-fg"
                :aria-expanded="reasonOpen"
                :aria-controls="`${id}-reason`"
                :title="reasonOpen ? 'Begründung ausblenden' : 'Begründung der Einstufung anzeigen'"
                @click="reasonOpen = !reasonOpen"
            >
                <VCIcon
                    name="fa6-solid:circle-info"
                    aria-hidden="true"
                /><span class="sr-only">Begründung der Einstufung</span>
            </button>
            <span
                class="text-xs tabular-nums text-fg-muted"
                :title="scoreTitle"
            ><span class="sr-only">{{ `${scoreLabel} ` }}</span>{{ numberText(row.S) }}</span>
            <span
                v-if="descriptor.modalityScale.kind !== 'NONE'"
                class="flex flex-wrap items-center gap-x-3 gap-y-1 max-sm:order-last max-sm:w-full"
            >
                <span
                    v-for="modality in modalities"
                    :key="modality.id"
                    class="flex items-center gap-1"
                    :data-weighted="modality.weighted"
                    :title="barTitle(modality)"
                >
                    <VCIcon
                        :name="similarityIcon(modality.icon)"
                        :class="modality.weighted ? 'text-criterion' : 'text-fg-muted'"
                        aria-hidden="true"
                    />
                    <span class="sr-only">{{ modality.label }}: {{ valueText(modality) }}</span>
                    <span
                        class="block h-1.5 w-6 overflow-hidden rounded-full sm:w-12"
                        :class="[modality.weighted ? 'bg-criterion/20' : 'bg-border',
                                 { 'bg-[repeating-linear-gradient(135deg,transparent_0_3px,var(--vc-color-fg-muted)_3px_5px)]':
                                     !modality.score?.assessable }]"
                        aria-hidden="true"
                    >
                        <span
                            v-if="modality.score?.assessable && modality.score.s !== null"
                            class="block h-full rounded-full"
                            :class="modality.weighted ? 'bg-criterion' : 'bg-fg-muted'"
                            :style="{ width: `${modality.score.s * (descriptor.modalityScale.kind === 'UNIT_INTERVAL' ? 100 : 1)}%` }"
                        />
                    </span>
                    <span
                        class="w-7 text-xs tabular-nums text-fg-muted"
                        aria-hidden="true"
                    >{{ modality.score?.assessable && modality.score.s !== null ? scoreText(modality.score.s) : '–' }}</span>
                </span>
                <span
                    v-if="row.C !== null && row.C < 1"
                    class="whitespace-nowrap text-xs text-fg-muted"
                >{{ weighted.filter(m => m.score?.assessable).length }} von {{ weighted.length }} vergleichbar</span>
            </span>
            <span class="ms-auto flex shrink-0 items-center gap-1">
                <VCButton
                    v-if="useCase"
                    as="a"
                    :href="patientHref(useCase, row.patientId)"
                    target="_blank"
                    rel="noopener"
                    title="Patient öffnen (neuer Tab)"
                    :theme-class="{ root: extend(similarityFocus) }"
                    color="neutral"
                    variant="ghost"
                    size="xs"
                >
                    <VCIcon
                        name="fa6-solid:arrow-up-right-from-square"
                        aria-hidden="true"
                    /><span class="max-2xl:sr-only"> Patient öffnen</span><span class="sr-only"> {{ code }} (neuer Tab)</span>
                </VCButton>
                <VCButton
                    :theme-class="{ root: extend(similarityFocus) }"
                    color="neutral"
                    variant="outline"
                    size="xs"
                    :aria-label="`Vergleichen: ${code}`"
                    @click="emit('compare', row)"
                >
                    <VCIcon
                        name="fa6-solid:code-compare"
                        aria-hidden="true"
                    /><span class="max-sm:sr-only"> Vergleichen</span>
                </VCButton>
            </span>
        </div>
        <p
            v-if="reason"
            v-show="reasonOpen"
            :id="`${id}-reason`"
            class="mt-1 text-xs text-fg sm:ps-8"
        >
            <span class="font-semibold">Einstufung:</span> {{ reason }}
        </p>
        <dl class="mt-1 min-w-0 gap-x-6 text-xs leading-5 sm:ps-8 lg:columns-2">
            <div
                v-for="modality in modalities"
                :key="modality.id"
                class="flex min-w-0 break-inside-avoid items-baseline gap-1.5"
                :class="[{ 'text-fg-muted': !modality.weighted },
                         hasItems(modality) ? '' : '[&:not(:has([data-filled]))]:hidden']"
            >
                <dt class="flex shrink-0 items-baseline gap-1.5 sm:w-20">
                    <VCIcon
                        :name="similarityIcon(modality.icon)"
                        class="w-3.5 shrink-0"
                        :class="modality.weighted ? 'text-criterion' : 'text-fg-muted'"
                        aria-hidden="true"
                    /><span
                        class="truncate"
                        :class="{ 'font-semibold': modality.weighted }"
                    >{{ modality.label }}</span>
                </dt>
                <dd class="min-w-0 flex-1 sm:line-clamp-2">
                    <slot
                        name="summary"
                        :row="row"
                        variant="criterion"
                        :modality="modality.id"
                        :matched="modality.items.matches.map((m) => m.display).filter((d) : d is string => !!d)"
                    />
                    <template
                        v-for="(match, index) in modality.items.matches"
                        :key="index"
                    >
                        <span class="sr-only">; </span><span
                            class="ms-1 rounded-full px-1"
                            :class="[toneClass(match.tone), { 'sr-only': index >= MAX_VISIBLE_MATCHES }]"
                        ><template v-if="glyph(match.tone)"><span aria-hidden="true">{{ marker(match.tone) }}</span><span
                            class="sr-only"
                        >{{ markerSpeech(match.tone) }}</span></template><template
                            v-else
                        >{{ marker(match.tone) }}</template>{{ match.display ?? '–' }}{{ match.relation ? ` · ${match.relation}` : '' }}</span>
                    </template>
                    <span
                        v-if="modality.items.matches.length > MAX_VISIBLE_MATCHES"
                        class="ms-1 whitespace-nowrap text-fg-muted"
                        aria-hidden="true"
                        :title="`${hiddenMatches(modality)} – vollständig unter „Vergleichen“`"
                    >+{{ modality.items.matches.length - MAX_VISIBLE_MATCHES }} weitere</span>
                    <template
                        v-for="(fact, index) in modality.items.facts"
                        :key="`f${index}`"
                    >
                        <span class="sr-only">; </span><span
                            class="ms-1"
                        >{{ fact.label }}: {{ fact.query ?? '–' }} / {{ fact.candidate ?? '–' }}</span>
                    </template>
                    <template
                        v-for="(note, index) in modality.items.notes"
                        :key="`n${index}`"
                    >
                        <span class="sr-only">; </span><span
                            class="ms-1"
                            :class="toneClass(note.tone)"
                        >{{ marker(note.tone) }}{{ note.text }}</span>
                    </template>
                </dd>
            </div>
            <div
                v-if="rowFacts.length"
                class="break-inside-avoid truncate"
            >
                <template
                    v-for="(fact, index) in rowFacts"
                    :key="index"
                >
                    <span
                        v-if="index"
                        aria-hidden="true"
                    > · </span><span
                        v-if="index"
                        class="sr-only"
                    >; </span><template v-if="glyph(fact.tone)">
                        <span aria-hidden="true">{{ marker(fact.tone) }}</span><span
                            class="sr-only"
                        >{{ markerSpeech(fact.tone) }}</span>
                    </template>{{ fact.text }}
                </template>
            </div>
        </dl>
        <p
            v-if="descriptor.modalityScale.text"
            class="sr-only"
        >
            {{ descriptor.modalityScale.text }}
        </p>
    </article>
</template>

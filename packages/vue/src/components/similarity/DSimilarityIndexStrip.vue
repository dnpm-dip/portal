<script setup lang="ts">
import type { FeatureState, MetricDescriptor, QueryFeature } from '@dnpm-dip/http-kit';
import {
    computed,
    nextTick,
    onMounted,
    onUnmounted,
    ref,
    watch,
} from 'vue';

const props = defineProps<{
    descriptor: MetricDescriptor,
    features: QueryFeature[],
    states: Record<string, string>
}>();
const expanded = ref(false);
const overflow = ref(false);
const flow = ref<HTMLElement>();
let observer: ResizeObserver | undefined;
function measure() {
    overflow.value = (flow.value?.scrollHeight ?? 0) > 52;
}
onMounted(() => {
    if (typeof ResizeObserver !== 'undefined') {
        observer = new ResizeObserver(measure);

        if (flow.value) {
            observer.observe(flow.value);
        }
    }

    measure();
});
onUnmounted(() => observer?.disconnect());
watch(() => props.features, async () => {
    await nextTick(); measure();
});

const emit = defineEmits<{ 'update:state': [id: string, state: FeatureState] }>();
function stateText(id: string) {
    const state = props.states[id] ?? 'ON';
    const labels: Record<string, string> = {
        ON: 'aktiv',
        MUST: 'Pflicht',
        IGNORE: 'ignorieren',
    };

    return labels[state] ?? state;
}
const groups = computed(() => {
    const ordered = [...props.descriptor.modalities.map((m) => ({ id: m.id as string | null, label: m.label })), { id: null, label: '' }];

    return ordered.flatMap((modality) => {
        const features = props.features.filter((f) => f.modality === modality.id);
        const names = [...new Set(features.map((f) => f.group))];

        return names.map((group) => ({
            modality,
            group,
            features: features.filter((f) => f.group === group),
        }));
    }).filter((g) => g.features.length);
});
function cycle(feature: QueryFeature) {
    const sequence: FeatureState[] = ['ON', ...props.descriptor.featureStates.states];
    const current = props.states[feature.id] ?? 'ON';

    emit('update:state', feature.id, sequence[(sequence.indexOf(current as FeatureState) + 1) % sequence.length] ?? 'ON');
}
</script>
<template>
    <section
        v-if="features.length"
        class="entity-card p-2"
        aria-label="Merkmale des Indexpatienten"
    >
        <div
            ref="flow"
            class="feature-flow"
            :class="{ collapsed: !expanded }"
        >
            <template
                v-for="(group, index) in groups"
                :key="index"
            >
                <span class="text-xs font-semibold">
                    {{ group.modality.label }} {{ group.group ?? '' }}
                </span>
                <button
                    v-for="feature in group.features"
                    :key="feature.id"
                    type="button"
                    class="rounded-full border border-border bg-bg px-2 py-0.5 text-xs"
                    :disabled="!feature.settable || !descriptor.featureStates.states.length"
                    :aria-label="`${feature.display}: ${stateText(feature.id)}`"
                    @click="cycle(feature)"
                >
                    {{ feature.display }} · {{ stateText(feature.id) }}<span v-if="!feature.active"> · inaktiv</span>
                </button>
            </template>
        </div>
        <button
            v-if="overflow"
            type="button"
            class="text-sm underline"
            :aria-expanded="expanded"
            @click="expanded = !expanded"
        >
            {{ expanded ? 'weniger Merkmale' : `alle Merkmale (${features.length})` }}
        </button>
    </section>
</template>

<style scoped>
.feature-flow { display: flex; flex-wrap: wrap; align-items: center; gap: 0.25rem; }
.collapsed { max-height: 3.25rem; overflow: hidden; }
.feature-flow:focus-within { max-height: none; }
</style>

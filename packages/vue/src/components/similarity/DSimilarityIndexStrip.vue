<script setup lang="ts">
import type { FeatureState, MetricDescriptor, QueryFeature } from '@dnpm-dip/http-kit';
import { computed } from 'vue';

const props = defineProps<{
    descriptor: MetricDescriptor,
    features: QueryFeature[],
    states: Record<string, string>
}>();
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
        class="entity-card p-4"
        aria-label="Merkmale des Indexpatienten"
    >
        <div
            v-for="(group, index) in groups"
            :key="index"
            class="mb-2"
        >
            <h3 class="section-label">
                {{ group.modality.label }} {{ group.group ?? '' }}
            </h3>
            <div class="flex flex-wrap gap-1">
                <button
                    v-for="feature in group.features"
                    :key="feature.id"
                    type="button"
                    class="rounded-full border border-border bg-bg px-2 py-1 text-sm"
                    :disabled="!feature.settable || !descriptor.featureStates.states.length"
                    :aria-label="`${feature.display}: ${stateText(feature.id)}`"
                    @click="cycle(feature)"
                >
                    {{ feature.display }} · {{ stateText(feature.id) }}<span v-if="!feature.active"> · inaktiv</span>
                </button>
            </div>
        </div>
    </section>
</template>

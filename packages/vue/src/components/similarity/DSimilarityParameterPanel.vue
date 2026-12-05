<script setup lang="ts">
import type { MetricDescriptor, ParameterSpec } from '@dnpm-dip/http-kit';
import { jsonEqual as similarityJsonEqual } from '@dnpm-dip/kit';
import { computed, defineComponent, h } from 'vue';
import { VCIcon } from '@vuecs/icon';
import { injectSimilarityRegistry } from './registry';
import { similarityColor, similarityIcon } from './icons';
import { weightMinimum } from './weight-minimum';

const props = defineProps<{
    descriptor: MetricDescriptor,
    parameters: Record<string, unknown>,
    preset?: Record<string, unknown>,
    filters?: ParameterSpec[],
    queryAssessable?: Record<string, boolean>
}>();
const emit = defineEmits<{ 'update:parameter': [id: string, value: unknown] }>();
const registry = injectSimilarityRegistry();
const towers = computed(() => props.descriptor.modalities.map((m, index) => ({
    ...m,
    index,
    weight: props.descriptor.parameters.find((p) => p.modality === m.id && p.kind === 'WEIGHT_STEP' && p.visibility === 'USER'),
})).filter((m) => m.weight));
const rest = computed(() => [
    ...props.descriptor.parameters.filter((p) =>
        p.visibility !== 'HIDDEN' && (p.kind === 'STRING_LIST' || (p.visibility === 'USER' && towers.value.every((m) =>
            !(m.id === p.modality))))),

]);
const advanced = computed(() => props.descriptor.parameters.filter((p) => p.visibility === 'ADVANCED' && p.kind !== 'STRING_LIST'));
function update(spec: ParameterSpec, value: unknown) {
    emit('update:parameter', spec.id, value);
}
function modalityControls(id: string) {
    return props.descriptor.parameters.filter((p) => p.modality === id && p.kind !== 'WEIGHT_STEP' && p.kind !== 'STRING_LIST' && p.visibility === 'USER');
}
const rules = computed(() => towers.value.flatMap((m) => modalityControls(m.id)));
const changedRules = computed(() => rules.value.filter((p) => !similarityJsonEqual(props.parameters[p.id], props.preset?.[p.id])).length);
function share(id: string) {
    const weights = props.descriptor.aggregation.stepWeights;

    if (props.descriptor.aggregation.kind !== 'WEIGHTED_SUM' || !weights) {
        return '';
    }

    const total = towers.value.reduce((sum, m) => sum + (weights[Number(props.parameters[m.weight!.id])] ?? 0), 0);
    const weight = weights[Number(props.parameters[id])] ?? 0;

    return weight && total ? `${Math.round(weight / total * 100)} %` : '–';
}
function disabled(spec: ParameterSpec) {
    return !!spec.enabledWhen && similarityJsonEqual(props.parameters[spec.enabledWhen.parameter], spec.enabledWhen.notEquals);
}
const ParameterControl = defineComponent({
    props: { spec: { type: Object as () => ParameterSpec, required: true } },
    setup(control) {
        return () => h('div', [
            h(registry.controls.get(control.spec.kind), {
                spec: control.spec,
                value: props.parameters[control.spec.id],
                disabled: disabled(control.spec),
                'onUpdate:value': (value: unknown) => update(control.spec, value),
            }),
            control.spec.description ? h('p', { class: 'text-xs text-fg-muted' }, control.spec.description) : null,
        ]);
    },
});
</script>
<template>
    <section
        class="entity-card p-2"
        aria-label="Einstellungen"
    >
        <details
            v-if="filters?.some((f) => f.visibility !== 'HIDDEN')"
            open
            class="mb-3"
        >
            <summary class="section-label cursor-pointer">
                Fallauswahl
            </summary>
            <div
                v-for="spec in filters?.filter((f) => f.visibility !== 'HIDDEN')"
                :key="spec.id"
                class="py-1"
            >
                <ParameterControl :spec="spec" />
            </div>
        </details>
        <h2
            v-if="towers.length"
            class="text-sm font-semibold"
        >
            Gewichtung
        </h2>
        <p
            v-if="towers.length"
            class="text-xs text-fg-muted"
        >
            bestimmt die Reihenfolge der Liste
        </p>
        <div class="equalizer-grid">
            <div
                v-for="modality in towers"
                :key="modality.id"
                :style="{ '--similarity-color': similarityColor(modality.index) }"
                class="equalizer-modality min-w-0"
            >
                <h2 class="text-xs break-words">
                    <VCIcon :name="similarityIcon(modality.icon)" /> {{ modality.label }}
                </h2>
                <component
                    :is="registry.controls.get(modality.weight!.kind)"
                    :spec="modality.weight"
                    :value="parameters[modality.weight!.id]"
                    :disabled="disabled(modality.weight!)"
                    :hide-label="modality.weight!.label === modality.label"
                    class="equalizer-control"
                    :preset="preset?.[modality.weight!.id]"
                    :minimum="weightMinimum(descriptor, parameters, modality.weight!)"
                    @update:value="update(modality.weight!, $event)"
                />
                <p
                    v-if="share(modality.weight!.id)"
                    class="text-xs"
                >
                    {{ share(modality.weight!.id) }}
                </p>
            </div>
        </div>
        <p
            v-for="modality in descriptor.modalities.filter((m) => queryAssessable?.[m.id] === false)"
            :key="modality.id"
            class="query-hint text-sm text-fg-muted"
        >
            {{ modality.label }}: keine vergleichbaren Angaben beim Indexpatienten
        </p>
        <p
            v-if="towers.length"
            class="text-xs text-fg-muted"
        >
            Klicken oder Pfeiltasten ↑ ↓: Gewicht ändern
        </p>
        <details
            v-if="rules.length"
            class="mt-2"
        >
            <summary class="cursor-pointer text-sm">
                Vergleichsregeln: {{ changedRules ? `${changedRules} geändert` : 'wie Vorgabe' }}
            </summary>
            <section
                v-for="modality in towers.filter((m) => modalityControls(m.id).length)"
                :key="modality.id"
                class="py-2"
            >
                <h3 class="text-sm font-semibold">
                    <VCIcon :name="similarityIcon(modality.icon)" /> {{ modality.label }}
                </h3>
                <div class="flex flex-wrap gap-3">
                    <div
                        v-for="spec in modalityControls(modality.id)"
                        :key="spec.id"
                    >
                        <ParameterControl :spec="spec" />
                    </div>
                </div>
            </section>
        </details>
        <details
            v-if="rest.length"
            open
            class="mt-4"
        >
            <summary class="section-label cursor-pointer">
                Weitere Einstellungen
            </summary>
            <div class="flex flex-wrap gap-4 py-3">
                <div
                    v-for="spec in rest"
                    :key="spec.id"
                >
                    <ParameterControl :spec="spec" />
                </div>
            </div>
        </details>
        <details
            v-if="advanced.length"
            class="mt-4"
        >
            <summary class="section-label cursor-pointer">
                Erweitert
            </summary>
            <div class="flex flex-wrap gap-4 py-3">
                <div
                    v-for="spec in advanced"
                    :key="spec.id"
                >
                    <ParameterControl :spec="spec" />
                </div>
            </div>
        </details>
    </section>
</template>

<style scoped>
.equalizer-grid {
    display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr);
    grid-template-rows: auto auto auto auto auto; gap: 0.25rem;
}
.equalizer-modality { display: grid; grid-template-rows: subgrid; grid-row: span 5; }
.equalizer-control { display: grid; grid-template-rows: subgrid; grid-row: 2 / span 3; }
.equalizer-control :deep([role="slider"]) { grid-row: 2; }
.equalizer-control :deep([role="slider"] + span) { grid-row: 3; }
.equalizer-modality > p { grid-row: 5; }
</style>

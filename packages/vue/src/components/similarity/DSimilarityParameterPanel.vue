<script setup lang="ts">
import type { Constraint, MetricDescriptor, ParameterSpec } from '@dnpm-dip/http-kit';
import { similarityJsonEqual } from '@dnpm-dip/kit';
import { computed } from 'vue';
import { VCIcon } from '@vuecs/icon';
import { injectSimilarityRegistry } from './registry';
import { similarityColor, similarityIcon } from './icons';
import { weightMinimum } from './weight-minimum';

const props = defineProps<{
    descriptor: MetricDescriptor,
    parameters: Record<string, unknown>,
    filters?: ParameterSpec[],
    filterConstraints?: Constraint[],
    queryAssessable?: Record<string, boolean>,
    constraintTexts?: string[]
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
    ...(props.filters ?? []).filter((p) => p.visibility !== 'HIDDEN' && (p.visibility === 'USER' || p.kind === 'STRING_LIST')),
]);
const advanced = computed(() => [...props.descriptor.parameters, ...(props.filters ?? [])].filter((p) => p.visibility === 'ADVANCED' && p.kind !== 'STRING_LIST'));
function update(spec: ParameterSpec, value: unknown) {
    const weights = props.descriptor.aggregation.stepWeights;

    if (spec.kind === 'WEIGHT_STEP' && props.descriptor.aggregation.kind === 'WEIGHTED_SUM' && weights) {
        const total = props.descriptor.parameters.filter((p) => p.kind === 'WEIGHT_STEP')
            .reduce((sum, p) => sum + (weights[Number(p.id === spec.id ? value : props.parameters[p.id])] ?? 0), 0);

        if (total === 0) {
            return;
        }
    }

    emit('update:parameter', spec.id, value);
}
function modalityChoice(id: string) {
    return props.descriptor.parameters.filter((p) => p.modality === id && p.kind !== 'WEIGHT_STEP' && p.visibility === 'USER')
        .map((p) => p.kind === 'BOOLEAN' ? `${p.label}: ${props.parameters[p.id] ? 'an' : 'aus'}` :
            p.options?.find((o) => similarityJsonEqual(o.value, props.parameters[p.id]))?.label ?? String(props.parameters[p.id]))
        .join(', ');
}
function disabled(spec: ParameterSpec) {
    return !!spec.enabledWhen && similarityJsonEqual(props.parameters[spec.enabledWhen.parameter], spec.enabledWhen.notEquals);
}
const violations = computed(() =>
    props.constraintTexts ?? [...props.descriptor.constraints, ...(props.filterConstraints ?? [])].filter((c) =>
        c.kind === 'AT_LEAST_ONE_TRUE' && c.parameters.every((id) =>
            !(props.parameters[id] === true))).map((c) =>
        c.text));
</script>
<template>
    <section
        class="entity-card p-2"
        aria-label="Einstellungen"
    >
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
                    :minimum="weightMinimum(descriptor, parameters, modality.weight!)"
                    @update:value="update(modality.weight!, $event)"
                />
                <p
                    v-if="queryAssessable?.[modality.id] === false"
                    class="text-sm text-fg-muted"
                >
                    Keine aktiven Merkmale
                </p>
                <details class="equalizer-disclosure">
                    <summary
                        class="cursor-pointer text-xs break-words"
                        :title="modalityChoice(modality.id)"
                    >
                        {{ modality.label }}: {{ modalityChoice(modality.id) }}
                    </summary>
                    <template
                        v-for="spec in descriptor.parameters"
                        :key="spec.id"
                    >
                        <component
                            :is="registry.controls.get(spec.kind)"
                            v-if="spec.modality === modality.id &&
                                spec.kind !== 'WEIGHT_STEP' &&
                                spec.kind !== 'STRING_LIST' &&
                                spec.visibility === 'USER'"
                            :spec="spec"
                            :value="parameters[spec.id]"
                            :disabled="disabled(spec)"
                            @update:value="update(spec, $event)"
                        />
                    </template>
                </details>
            </div>
        </div>
        <details
            v-if="rest.length"
            open
            class="mt-4"
        >
            <summary class="section-label cursor-pointer">
                Weitere Einstellungen
            </summary>
            <div class="flex flex-wrap gap-4 py-3">
                <component
                    :is="registry.controls.get(spec.kind)"
                    v-for="spec in rest"
                    :key="spec.id"
                    :spec="spec"
                    :value="parameters[spec.id]"
                    :disabled="disabled(spec)"
                    @update:value="update(spec, $event)"
                />
            </div>
        </details>
        <details
            v-if="advanced.length"
            class="mt-4"
        >
            <summary class="section-label cursor-pointer">
                Experten
            </summary>
            <div class="flex flex-wrap gap-4 py-3">
                <component
                    :is="registry.controls.get(spec.kind)"
                    v-for="spec in advanced"
                    :key="spec.id"
                    :spec="spec"
                    :value="parameters[spec.id]"
                    :disabled="disabled(spec)"
                    @update:value="update(spec, $event)"
                />
            </div>
        </details>
        <p
            v-for="text in violations"
            :key="text"
            role="alert"
        >
            {{ text }}
        </p>
    </section>
</template>

<style scoped>
.equalizer-grid {
    display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr);
    grid-template-rows: auto auto auto auto auto auto; gap: 0.25rem;
}
.equalizer-modality { display: grid; grid-template-rows: subgrid; grid-row: span 6; }
.equalizer-control { display: grid; grid-template-rows: subgrid; grid-row: 2 / span 3; }
.equalizer-control :deep([role="slider"]) { grid-row: 2; }
.equalizer-control :deep([role="slider"] + span) { grid-row: 3; }
.equalizer-modality > p { grid-row: 5; }
.equalizer-disclosure { grid-row: 6; }
</style>

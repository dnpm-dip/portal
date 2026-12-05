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
    preset?: Record<string, unknown>,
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

]);
const advanced = computed(() => props.descriptor.parameters.filter((p) => p.visibility === 'ADVANCED' && p.kind !== 'STRING_LIST'));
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
                <component
                    :is="registry.controls.get(spec.kind)"
                    :spec="spec"
                    :value="parameters[spec.id]"
                    :disabled="disabled(spec)"
                    @update:value="update(spec, $event)"
                />
                <p
                    v-if="spec.description"
                    class="text-xs text-fg-muted"
                >
                    {{ spec.description }}
                </p>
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
                    v-if="queryAssessable?.[modality.id] === false"
                    class="query-hint text-sm text-fg-muted"
                >
                    Keine vergleichbaren Angaben beim Indexpatienten
                </p>
                <p
                    v-if="share(modality.weight!.id)"
                    class="text-xs"
                >
                    {{ share(modality.weight!.id) }}
                </p>
            </div>
        </div>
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
                        <component
                            :is="registry.controls.get(spec.kind)"
                            :spec="spec"
                            :value="parameters[spec.id]"
                            :disabled="disabled(spec)"
                            @update:value="update(spec, $event)"
                        />
                        <p
                            v-if="spec.description"
                            class="text-xs text-fg-muted"
                        >
                            {{ spec.description }}
                        </p>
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
                    <component
                        :is="registry.controls.get(spec.kind)"
                        :spec="spec"
                        :value="parameters[spec.id]"
                        :disabled="disabled(spec)"
                        @update:value="update(spec, $event)"
                    />
                    <p
                        v-if="spec.description"
                        class="text-xs text-fg-muted"
                    >
                        {{ spec.description }}
                    </p>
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
                    <component
                        :is="registry.controls.get(spec.kind)"
                        :spec="spec"
                        :value="parameters[spec.id]"
                        :disabled="disabled(spec)"
                        @update:value="update(spec, $event)"
                    />
                    <p
                        v-if="spec.description"
                        class="text-xs text-fg-muted"
                    >
                        {{ spec.description }}
                    </p>
                </div>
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
.equalizer-modality > .query-hint { grid-row: 6; }
</style>

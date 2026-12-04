<script setup lang="ts">
import type { Constraint, MetricDescriptor, ParameterSpec } from '@dnpm-dip/http-kit';
import { similarityJsonEqual } from '@dnpm-dip/kit';
import { computed } from 'vue';
import { VCIcon } from '@vuecs/icon';
import { injectSimilarityRegistry } from './registry';
import { similarityColor, similarityIcon } from './icons';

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
        p.visibility === 'USER' && (p.kind === 'STRING_LIST' || towers.value.every((m) =>
            !(m.id === p.modality)))),
    ...(props.filters ?? []).filter((p) => p.visibility === 'USER'),
]);
const advanced = computed(() => [...props.descriptor.parameters, ...(props.filters ?? [])].filter((p) => p.visibility === 'ADVANCED'));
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
        class="entity-card p-4"
        aria-label="Einstellungen"
    >
        <div class="grid gap-4 md:grid-cols-3 xl:grid-cols-5">
            <div
                v-for="modality in towers"
                :key="modality.id"
                :style="{ '--similarity-color': similarityColor(modality.index) }"
                class="flex flex-col gap-3"
            >
                <h3 class="section-label">
                    <VCIcon :name="similarityIcon(modality.icon)" /> {{ modality.label }}
                </h3>
                <p
                    v-if="queryAssessable?.[modality.id] === false"
                    class="text-sm text-fg-muted"
                >
                    Keine aktiven Merkmale
                </p>
                <component
                    :is="registry.controls.get(modality.weight!.kind)"
                    :spec="modality.weight"
                    :value="parameters[modality.weight!.id]"
                    :disabled="disabled(modality.weight!)"
                    @update:value="emit('update:parameter', modality.weight!.id, $event)"
                />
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
                        @update:value="emit('update:parameter', spec.id, $event)"
                    />
                </template>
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
                    @update:value="emit('update:parameter', spec.id, $event)"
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
                    @update:value="emit('update:parameter', spec.id, $event)"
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

<script setup lang="ts">
import type { MetricDescriptor } from '@dnpm-dip/http-kit';
import { computed } from 'vue';
import { jsonEqual as similarityJsonEqual } from '@dnpm-dip/kit';
import { stepFromPoint, vertexOf } from './radar-geometry';
import { similarityColor } from './icons';
import { weightMinimum } from './weight-minimum';

const props = defineProps<{
    descriptor : MetricDescriptor,
    parameters : Record<string, unknown>,
    preset? : Record<string, unknown>
}>();
const emit = defineEmits<{ 'update:parameter' : [id : string, value : unknown] }>();
const axes = computed(() => props.descriptor.modalities.map((m, i) => ({
    ...m,
    i,
    spec: props.descriptor.parameters.find((p) => p.kind === 'WEIGHT_STEP' && p.modality === m.id && p.visibility === 'USER')!,
})).filter((axis) => axis.spec));
const visible = computed(() => props.descriptor.aggregation.kind === 'WEIGHTED_SUM' && axes.value.length >= 3);
const maxStep = computed(() => (axes.value[0]?.spec.options?.length ?? 1) - 1);
function disabled(index : number) {
    const condition = axes.value[index]?.spec.enabledWhen;

    return !!condition && similarityJsonEqual(props.parameters[condition.parameter], condition.notEquals);
}
function minimum(index : number) {
    const { spec } = axes.value[index]!;

    return Math.max(0, spec.options?.findIndex((o) => similarityJsonEqual(o.value, weightMinimum(props.descriptor, props.parameters, spec))) ?? 0);
}
function step(index : number, values : Record<string, unknown>) {
    return Math.max(0, axes.value[index]!.spec.options?.findIndex((o) => similarityJsonEqual(o.value, values[axes.value[index]!.spec.id])) ?? 0);
}
function vertex(index : number, values : Record<string, unknown>) {
    return vertexOf(step(index, values), (axes.value[index]!.spec.options?.length ?? 1) - 1, index, axes.value.length, 70);
}
function polygon(values : Record<string, unknown>) {
    return axes.value.map((_, i) => {
        const p = vertex(i, values);

        return `${p.x},${p.y}`;
    }).join(' ');
}
function ringPoints(ring : number) {
    return axes.value.map((_, index) => {
        const point = vertexOf(ring, maxStep.value, index, axes.value.length, 70);

        return `${point.x},${point.y}`;
    }).join(' ');
}
const customised = computed(() =>
    props.preset && axes.value.some((a) =>
        !similarityJsonEqual(props.parameters[a.spec.id], props.preset![a.spec.id])));
function pointer(event : PointerEvent) {
    const svg = event.currentTarget as SVGSVGElement;
    const rect = svg.getBoundingClientRect();

    if (!rect.width || !rect.height) {
        return;
    }

    const x = ((event.clientX - rect.left) / rect.width) * 200 - 100;
    const y = ((event.clientY - rect.top) / rect.height) * 200 - 100;
    const angle = (Math.atan2(y, x) + Math.PI / 2 + 2 * Math.PI) % (2 * Math.PI);
    const index = Math.round((angle * axes.value.length) / (2 * Math.PI)) % axes.value.length;
    const axis = axes.value[index];

    if (!axis || disabled(index)) {
        return;
    }

    const { spec } = axis;
    const next = Math.max(minimum(index), stepFromPoint(x, y, (spec.options?.length ?? 1) - 1, index, axes.value.length, 70));

    if (spec.options?.[next] && spec.options[next].value !== props.parameters[spec.id]) {
        emit('update:parameter', spec.id, spec.options[next].value);
    }

    if (event.type === 'pointerdown') {
        svg.setPointerCapture?.(event.pointerId);
    }
}
function key(event : KeyboardEvent, index : number) {
    const delta = {
        ArrowUp: 1,
        ArrowRight: 1,
        ArrowDown: -1,
        ArrowLeft: -1,
    }[event.key];

    if (!delta && event.key !== 'Home' && event.key !== 'End') {
        return;
    }

    event.preventDefault();

    const axis = axes.value[index];

    if (!axis || disabled(index)) {
        return;
    }

    let next = step(index, props.parameters) + (delta ?? 0);

    if (event.key === 'Home') {
        next = 0;
    } else if (event.key === 'End') {
        next = (axis.spec.options?.length ?? 1) - 1;
    }

    const option = axis.spec.options?.[Math.max(minimum(index), Math.min((axis.spec.options?.length ?? 1) - 1, next))];

    if (option && option.value !== props.parameters[axis.spec.id]) {
        emit('update:parameter', axis.spec.id, option.value);
    }
}
</script>
<template>
    <figure
        v-if="visible"
        class="entity-card p-4"
        aria-label="Gewichte"
    >
        <svg
            viewBox="-100 -100 200 200"
            class="mx-auto max-h-48 w-full touch-none"
            role="group"
            aria-label="Gewichte ändern"
            @pointerdown="pointer"
            @pointermove="$event.buttons && pointer($event)"
        >
            <polygon
                v-for="ring in maxStep"
                :key="ring"
                :points="ringPoints(ring)"
                fill="none"
                stroke="var(--vc-color-border)"
            />
            <polygon
                v-if="customised && preset"
                :points="polygon(preset)"
                fill="none"
                stroke="currentColor"
                stroke-dasharray="4 3"
                data-preset
            />
            <polygon
                :points="polygon(parameters)"
                fill="var(--vc-color-primary-500)"
                fill-opacity="0.15"
                stroke="currentColor"
            />
            <g
                v-for="(axis, index) in axes"
                :key="axis.id"
            >
                <circle
                    class="focus-visible:stroke-current focus-visible:stroke-3"
                    :cx="vertex(index, parameters).x"
                    :cy="vertex(index, parameters).y"
                    r="5"
                    :fill="similarityColor(axis.i)"
                    :tabindex="disabled(index) ? -1 : 0"
                    :aria-disabled="disabled(index)"
                    role="slider"
                    :aria-label="`Radar: ${axis.label}`"
                    :aria-valuemin="minimum(index)"
                    :aria-valuemax="(axis.spec.options?.length ?? 1) - 1"
                    :aria-valuenow="step(index, parameters)"
                    :aria-valuetext="axis.spec.options?.[step(index, parameters)]?.label"
                    @keydown="key($event, index)"
                />
            </g>
        </svg>
        <figcaption class="text-sm">
            <span
                v-for="(axis, index) in axes"
                :key="axis.id"
                class="inline-block me-2"
            >{{ axis.label }}: {{ axis.spec.options?.[step(index, parameters)]?.label }}</span>
        </figcaption>
    </figure>
</template>

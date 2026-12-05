<script setup lang="ts">
import type { ParameterSpec } from '@dnpm-dip/http-kit';
import { computed } from 'vue';

const props = defineProps<{
    spec: ParameterSpec,
    value: unknown,
    disabled?: boolean,
    hideLabel?: boolean,
    minimum?: unknown,
    preset?: unknown
}>();
const emit = defineEmits<{ 'update:value': [value: unknown] }>();
const index = computed(() => Math.max(0, props.spec.options?.findIndex((o) => o.value === props.value) ?? 0));
const minimumIndex = computed(() => Math.max(0, props.spec.options?.findIndex((o) => o.value === props.minimum) ?? 0));
const presetIndex = computed(() => Math.max(0, props.spec.options?.findIndex((o) => o.value === props.preset) ?? 0));
const presetText = computed(() => `Vorgabe: ${props.spec.options?.find((o) => o.value === props.preset)?.label ?? '–'}`);
function set(i: number) {
    const options = props.spec.options ?? [];
    const option = options[Math.max(minimumIndex.value, Math.min(options.length - 1, i))];

    if (!props.disabled && option && option.value !== props.value) {
        emit('update:value', option.value);
    }
}
function key(event: KeyboardEvent) {
    const delta = {
        ArrowUp: 1,
        ArrowRight: 1,
        ArrowDown: -1,
        ArrowLeft: -1,
    }[event.key];

    if (delta) {
        event.preventDefault(); set(index.value + delta);
    }

    if (event.key === 'Home') {
        event.preventDefault(); set(0);
    }

    if (!(event.key === 'End')) {
        return;
    }

    event.preventDefault(); set((props.spec.options?.length ?? 1) - 1);
}
function pointer(event: MouseEvent) {
    const segment = (event.target as HTMLElement).closest<HTMLElement>('[data-segment]');

    if (!segment) {
        return;
    }

    const value = Number(segment.dataset.segment);

    set(index.value === value ? value - 1 : value);
}
</script>
<template>
    <div
        class="flex flex-col gap-2"
        :data-parameter="spec.id"
    >
        <span
            v-if="!hideLabel"
            class="equalizer-label text-sm font-semibold"
        >{{ spec.label }}</span>
        <div
            role="slider"
            :tabindex="disabled ? -1 : 0"
            :aria-label="spec.label"
            :aria-valuemin="minimumIndex"
            :aria-valuemax="(spec.options?.length ?? 1) - 1"
            :aria-valuenow="index"
            :aria-valuetext="`${spec.options?.[index]?.label ?? ''}${preset !== undefined ? `; ${presetText}` : ''}`"
            :aria-disabled="disabled"
            class="relative flex cursor-pointer flex-col-reverse gap-1 rounded border border-border p-2 focus:outline-2"
            @keydown="key"
            @click="pointer"
        >
            <span
                v-for="segment in (spec.options?.length ?? 1) - 1"
                :key="segment"
                aria-hidden="true"
                :data-segment="segment"
                class="relative h-5 rounded border border-border"
                :style="{ background: segment <= index ? 'var(--similarity-color, var(--vc-color-primary-500))' : undefined }"
            >
                <span
                    v-if="preset !== undefined && preset !== value && segment === Math.max(1, presetIndex)"
                    class="pointer-events-none absolute inset-x-0 border-t-2 border-border-strong"
                    :class="presetIndex === 0 ? 'bottom-0' : 'bottom-1/2'"
                />
            </span>
        </div>
        <span class="text-sm">{{ spec.options?.[index]?.label }}</span>
        <span
            v-if="preset !== undefined"
            aria-hidden="true"
            class="text-sm text-fg-muted"
            :title="presetText"
        >{{ presetText }}</span>
    </div>
</template>

<style scoped>
.equalizer-label { grid-row: 1; }
</style>

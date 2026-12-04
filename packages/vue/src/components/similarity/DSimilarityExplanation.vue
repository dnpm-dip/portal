<script setup lang="ts">
import type { Explanation, MetricDescriptor, Row } from '@dnpm-dip/http-kit';
import { computed } from 'vue';
import { injectSimilarityRegistry } from './registry';
import DSimilarityGenericExplanation from './DSimilarityGenericExplanation.vue';

const props = defineProps<{
    explanation: Explanation,
    descriptor: MetricDescriptor,
    row: Row,
    modality?: string | null,
    rowMode?: boolean
}>();
const registry = injectSimilarityRegistry();
const renderer = computed(() => !props.rowMode && registry.renderers.find(props.descriptor.id, props.descriptor.version, props.modality ?? null));
</script>
<template>
    <component
        :is="renderer"
        v-if="renderer"
        :explanation="explanation"
        :descriptor="descriptor"
        :row="row"
        :modality="modality ?? null"
    >
        <template #fallback>
            <DSimilarityGenericExplanation
                :explanation="explanation"
                :row-mode="rowMode"
            />
        </template>
    </component>
    <DSimilarityGenericExplanation
        v-else
        :explanation="explanation"
        :row-mode="rowMode"
    />
</template>

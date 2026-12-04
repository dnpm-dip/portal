import type { AggregatorRegistry } from '@dnpm-dip/kit';
import type { Component } from 'vue';

export type SimilarityRendererKey = {
    metricId: string,
    version: string,
    modality: string
};
export type SimilarityRegistry = {
    aggregators: AggregatorRegistry,
    controls: { register(kind: string, component: Component): void, get(kind: string): Component },
    renderers: {
        register(key: SimilarityRendererKey, component: Component): void,
        find(metricId: string, version: string, modality: string | null): Component | undefined
    }
};

<script setup lang="ts">
import type { FeatureState, MetricDescriptor, QueryFeature } from '@dnpm-dip/http-kit';
import { VCIcon } from '@vuecs/icon';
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
const root = ref<HTMLElement>();
const menu = ref<string | null>(null);
const position = ref({ left: '0px', top: '0px' });
let trigger: HTMLButtonElement | undefined;
function close() {
    if (!menu.value) {
        return;
    }

    menu.value = null;
    trigger?.focus({ preventScroll: true });
}
function outside(event: PointerEvent) {
    const target = event.target as Node;

    if (menu.value && !root.value?.querySelector('[role="menu"]')?.contains(target) && !trigger?.contains(target)) {
        close();
    }
}
function menuKey(event: KeyboardEvent) {
    const items = [...(root.value?.querySelectorAll<HTMLButtonElement>('[role="menuitemradio"]') ?? [])];
    const index = items.indexOf(document.activeElement as HTMLButtonElement);
    const next = {
        ArrowDown: index + 1,
        ArrowUp: index - 1,
        Home: 0,
        End: items.length - 1,
    }[event.key];

    if (next === undefined || !items.length) {
        return;
    }

    event.preventDefault();
    items[(next + items.length) % items.length]?.focus();
}
function open(feature: QueryFeature, event: MouseEvent) {
    trigger = event.currentTarget as HTMLButtonElement;

    const box = trigger.getBoundingClientRect();
    const parent = root.value!.getBoundingClientRect();

    position.value = { left: `${Math.min(box.left - parent.left, Math.max(0, parent.width - 230))}px`, top: `${box.bottom - parent.top}px` };
    menu.value = menu.value === feature.id ? null : feature.id;
    void nextTick(() => root.value?.querySelector<HTMLElement>('[role="menuitemradio"]')?.focus());
}
function select(state: FeatureState) {
    if (menu.value) {
        emit('update:state', menu.value, state);
    }

    close();
}
let observer: ResizeObserver | undefined;
function measure() {
    if (!expanded.value) {
        overflow.value = (flow.value?.scrollHeight ?? 0) > (flow.value?.clientHeight ?? 0);
    }
}
onMounted(() => {
    document.addEventListener('pointerdown', outside);

    if (typeof ResizeObserver !== 'undefined') {
        observer = new ResizeObserver(measure);

        if (flow.value) {
            observer.observe(flow.value);
        }
    }

    measure();
});
onUnmounted(() => {
    observer?.disconnect();
    document.removeEventListener('pointerdown', outside);
});
watch(() => props.features, async () => {
    await nextTick(); measure();
});

const emit = defineEmits<{ 'update:state': [id: string, state: FeatureState] }>();
function stateText(id: string) {
    const state = props.states[id] ?? 'ON';
    const labels: Record<string, string> = {
        ON: 'berücksichtigt',
        MUST: 'muss übereinstimmen',
        IGNORE: 'nicht berücksichtigt',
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
</script>
<template>
    <section
        v-if="features.length"
        ref="root"
        class="feature-card entity-card relative p-2"
        aria-label="Merkmale des Indexpatienten"
        @keydown.esc.prevent="close"
    >
        <p class="text-xs text-fg-muted">
            Merkmale des Indexpatienten – zum Festlegen anklicken
        </p>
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
                    :class="{
                        'border-2 border-primary-500': states[feature.id] === 'MUST',
                        'text-fg-muted line-through': states[feature.id] === 'IGNORE',
                        'text-fg-muted': !feature.active,
                        'cursor-pointer': feature.settable
                    }"
                    :title="!feature.active ? 'Wird mit den aktuellen Einstellungen nicht verglichen' : undefined"
                    :disabled="!feature.settable || !descriptor.featureStates.states.length"
                    :aria-label="`${feature.display}: ${stateText(feature.id)}`"
                    aria-haspopup="menu"
                    :aria-expanded="menu === feature.id"
                    @click="open(feature, $event)"
                >
                    <VCIcon
                        v-if="states[feature.id] === 'MUST'"
                        name="fa6-solid:lock"
                    />
                    {{ feature.display }}<span v-if="states[feature.id] && states[feature.id] !== 'ON'"> · {{ stateText(feature.id) }}</span>
                    <VCIcon
                        v-if="feature.settable && descriptor.featureStates.states.length"
                        name="fa6-solid:chevron-down"
                    />
                </button>
            </template>
        </div>
        <div
            v-if="menu"
            role="menu"
            class="absolute z-30 rounded border border-border bg-bg p-1 shadow-lg"
            :style="position"
            @keydown="menuKey"
        >
            <button
                v-for="state in (['ON', ...descriptor.featureStates.states] as FeatureState[])"
                :key="state"
                role="menuitemradio"
                type="button"
                class="block w-full px-3 py-1 text-left text-sm"
                :aria-checked="(states[menu] ?? 'ON') === state"
                @click="select(state)"
            >
                {{ state === 'ON' ? 'berücksichtigen' : state === 'MUST' ? 'muss übereinstimmen' : 'nicht berücksichtigen' }}
            </button>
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
.feature-card { padding: 0.375rem 0.5rem; }
.feature-flow { display: flex; flex-wrap: wrap; align-items: center; gap: 0.25rem; }
.collapsed { height: 3.25rem; overflow: hidden; }
</style>

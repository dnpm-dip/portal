<!--
  - Copyright (c) 2024.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script lang="ts">
import { storeToRefs } from '@authup/client-web-kit';
import { VCButton } from '@vuecs/button';
import { VCFilterPanel } from '@vuecs/filters';
import { computed, defineComponent, provide } from 'vue';
import { useQueryFilterStore } from '../../../stores';
import { QueryFilterResetSymbol } from './query-filter-panel';

export default defineComponent({
    components: { VCButton, VCFilterPanel },
    emits: ['submitted'],
    setup(_props, { emit }) {
        const store = useQueryFilterStore();
        const { dirty, items } = storeToRefs(store);

        const active = computed(() => Object.values(items.value).some((entries) => entries.length > 0));

        const listeners = new Set<() => void>();

        provide(QueryFilterResetSymbol, (listener) => {
            listeners.add(listener);

            return () => listeners.delete(listener);
        });

        const reset = () => {
            for (const listener of listeners) {
                listener();
            }
        };

        const submit = () => {
            store.commit();

            emit('submitted');
        };

        return {
            active,
            dirty,
            reset,
            submit,
        };
    },
});
</script>
<template>
    <VCFilterPanel
        title="Filter"
        reset-label="Zurücksetzen"
        :active="active"
        @reset="reset"
    >
        <slot name="default" />

        <div class="sticky bottom-0 rounded-b-md bg-bg">
            <VCButton
                type="button"
                size="sm"
                class="w-full"
                :color="dirty ? 'primary' : 'neutral'"
                :variant="dirty ? undefined : 'soft'"
                :disabled="!dirty"
                @click.prevent="submit"
            >
                Anwenden
            </VCButton>
        </div>
    </VCFilterPanel>
</template>

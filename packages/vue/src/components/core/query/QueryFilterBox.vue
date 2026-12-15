<!--
  - Copyright (c) 2024.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script lang="ts">
import { VCButton } from '@vuecs/button';
import { VCIcon } from '@vuecs/icon';
import {
    defineComponent,
    inject,
    onBeforeUnmount,
    ref,
    useId,
} from 'vue';
import { QueryFilterResetSymbol } from './query-filter-panel';

export default defineComponent({
    components: { VCButton, VCIcon },
    props: {
        name: {
            type: String,
            required: true,
        },
        active: {
            type: Boolean,
            default: false,
        },
    },
    emits: ['reset'],
    setup(_props, { emit }) {
        const id = useId();
        const extended = ref(false);

        const toggleExtended = () => {
            extended.value = !extended.value;
        };

        const reset = () => {
            emit('reset');
        };

        const unregister = inject(QueryFilterResetSymbol, undefined)?.(reset);

        onBeforeUnmount(() => unregister?.());

        return {
            titleId: `${id}-title`,
            bodyId: `${id}-body`,
            extended,
            toggleExtended,
            reset,
        };
    },
});
</script>
<template>
    <section
        class="flex flex-col gap-3"
        :aria-labelledby="titleId"
    >
        <div class="flex min-h-6 items-center gap-2">
            <button
                type="button"
                class="flex min-w-0 grow cursor-pointer items-center gap-2 text-left text-sm font-semibold text-fg"
                :aria-expanded="extended"
                :aria-controls="bodyId"
                @click.prevent="toggleExtended"
            >
                <span
                    :id="titleId"
                    class="min-w-0"
                >
                    <slot name="title">
                        Filter
                    </slot>
                </span>
                <VCIcon
                    v-if="active"
                    name="fa6-solid:circle"
                    class="size-1.5 shrink-0 text-success-600"
                    role="img"
                    aria-label="Filter aktiv"
                />
                <VCIcon
                    :name="extended ? 'fa6-solid:chevron-up' : 'fa6-solid:chevron-down'"
                    class="ms-auto shrink-0 text-xs text-fg-muted"
                />
            </button>
            <VCButton
                v-if="active"
                type="button"
                size="xs"
                color="neutral"
                variant="ghost"
                title="Filter zurücksetzen"
                aria-label="Filter zurücksetzen"
                @click.prevent="reset"
            >
                <VCIcon name="fa6-solid:rotate-left" />
            </VCButton>
        </div>
        <div
            v-show="extended"
            :id="bodyId"
            class="flex flex-col gap-4"
        >
            <slot name="default" />
        </div>
    </section>
</template>

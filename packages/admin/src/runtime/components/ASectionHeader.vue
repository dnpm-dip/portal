<script lang="ts">
import { AContentAction } from '@authup/client-web-components';
import { VCIcon } from '@vuecs/icon';
import { defineComponent } from 'vue';

export default defineComponent({
    components: { AContentAction, VCIcon },
    props: {
        icon: {
            type: String,
            required: true,
        },
        overviewUrl: {
            type: String,
            required: true,
        },
        addUrl: {
            type: String,
            required: true,
        },
        addDisabled: {
            type: Boolean,
            default: false,
        },
    },
});
</script>
<template>
    <header class="mb-4 flex items-center gap-4">
        <span
            class="flex size-12 shrink-0 items-center justify-center rounded-xl
                   bg-gradient-to-br from-primary-500 to-primary-700 text-xl text-on-primary shadow-md"
        >
            <VCIcon :name="icon" />
        </span>
        <div class="min-w-0">
            <h1 class="mb-0 text-2xl font-bold tracking-tight">
                <slot />
            </h1>
            <p class="mb-0 text-sm text-fg-muted">
                <slot name="subtitle" />
            </p>
        </div>
        <div class="ms-auto shrink-0">
            <AContentAction
                :overview-url="overviewUrl"
                :add-url="addUrl"
                :add-disabled="addDisabled"
            />
        </div>
    </header>
</template>

<script lang="ts">
import { PageMetaKey } from '@dnpm-dip/vue';
import { VCIcon } from '@vuecs/icon';
import {
    createError,
    defineNuxtComponent,
    definePageMeta,
    useRuntimeConfig,
} from '#imports';
import { PermissionName } from '../shared/constants';

export default defineNuxtComponent({
    components: { VCIcon },
    setup() {
        definePageMeta({
            [PageMetaKey.REQUIRED_LOGGED_IN]: true,
            [PageMetaKey.REQUIRED_PERMISSIONS]: [
                PermissionName.MTB_QUERY_SUBMIT,
                PermissionName.RD_QUERY_SUBMIT,
            ],
        });

        if (!useRuntimeConfig().public.assistantEnabled) {
            throw createError({
                statusCode: 404, 
                statusMessage: 'Page Not Found', 
                fatal: true, 
            });
        }

        return {};
    },
});
</script>
<template>
    <div>
        <header class="mb-4 flex items-center gap-4">
            <span
                class="flex size-12 shrink-0 items-center justify-center rounded-xl
                       bg-gradient-to-br from-primary-500 to-primary-700 text-xl text-on-primary shadow-md"
            >
                <VCIcon name="fa6-solid:robot" />
            </span>
            <div class="min-w-0">
                <h1 class="mb-0 text-2xl font-bold tracking-tight">
                    Assistent
                </h1>
                <p class="mb-0 text-sm text-fg-muted">
                    Fragen an die Daten dieses Standorts
                </p>
            </div>
        </header>
    </div>
</template>

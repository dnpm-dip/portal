<script lang="ts">
import type { IdentityProvider } from '@authup/core-kit';
import { AIdentityProvidersView } from '@authup/client-web-components';
import { defineNuxtComponent } from '#app';

export default defineNuxtComponent({
    components: { AIdentityProvidersView },
    emits: ['deleted'],
    setup(_props, { emit }) {
        return {
            handleDeleted: (entity: IdentityProvider) => emit('deleted', entity),
            recordTo: (row: IdentityProvider) => `/admin/identity-providers/${row.id}`,
        };
    },
});
</script>
<template>
    <AIdentityProvidersView
        :record-to="recordTo"
        @deleted="handleDeleted"
    />
</template>

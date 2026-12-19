<script lang="ts">
import type { Client } from '@authup/core-kit';
import { AClientsView } from '@authup/client-web-components';
import { defineNuxtComponent } from '#app';

export default defineNuxtComponent({
    components: { AClientsView },
    emits: ['deleted'],
    setup(_props, { emit }) {
        return {
            handleDeleted: (entity: Client) => emit('deleted', entity),
            recordTo: (row: Client) => `/admin/clients/${row.id}`,
        };
    },
});
</script>
<template>
    <AClientsView
        :record-to="recordTo"
        @deleted="handleDeleted"
    />
</template>

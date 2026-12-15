<script lang="ts">
import type { Role } from '@authup/core-kit';
import { ARolesView } from '@authup/client-web-components';
import { defineNuxtComponent } from '#app';

export default defineNuxtComponent({
    components: { ARolesView },
    emits: ['deleted'],
    setup(_props, { emit }) {
        return {
            handleDeleted: (entity: Role) => emit('deleted', entity),
            recordTo: (row: Role) => `/admin/roles/${row.id}`,
        };
    },
});
</script>
<template>
    <ARolesView
        :record-to="recordTo"
        @deleted="handleDeleted"
    />
</template>

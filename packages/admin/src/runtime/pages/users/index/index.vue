<script lang="ts">
import type { User } from '@authup/core-kit';
import { AUsersView } from '@authup/client-web-components';
import { defineNuxtComponent } from '#app';

export default defineNuxtComponent({
    components: { AUsersView },
    emits: ['deleted'],
    setup(_props, { emit }) {
        return {
            handleDeleted: (entity: User) => emit('deleted', entity),
            recordTo: (row: User) => `/admin/users/${row.id}`,
        };
    },
});
</script>
<template>
    <AUsersView
        :record-to="recordTo"
        @deleted="handleDeleted"
    />
</template>

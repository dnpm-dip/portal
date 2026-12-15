<script lang="ts">
import { AIdentitySessionsView } from '@authup/client-web-components';
import type { Client } from '@authup/core-kit';
import { PermissionName } from '@authup/core-kit';
import { PageMetaKey, useToast } from '@dnpm-dip/vue';
import type { PropType } from 'vue';
import { defineNuxtComponent, definePageMeta } from '#imports';

export default defineNuxtComponent({
    components: { AIdentitySessionsView },
    props: {
        entity: {
            type: Object as PropType<Client>,
            required: true,
        },
    },
    emits: ['failed'],
    setup(_props, { emit }) {
        definePageMeta({
            [PageMetaKey.REQUIRED_LOGGED_IN]: true,
            [PageMetaKey.REQUIRED_PERMISSIONS]: [
                PermissionName.SESSION_READ,
            ],
        });

        const toast = useToast();

        const handleRevoked = (count: number) => {
            toast.show({ variant: 'success', body: count === 1 ? 'Eine Sitzung wurde beendet.' : `${count} Sitzungen wurden beendet.` });
        };

        const handleFailed = (e: Error) => {
            emit('failed', e);
        };

        return { handleFailed, handleRevoked };
    },
});
</script>
<template>
    <AIdentitySessionsView
        :entity-id="entity.id"
        entity-type="client"
        @revoked="handleRevoked"
        @failed="handleFailed"
    />
</template>

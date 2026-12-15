<script lang="ts">
import { AUserIdentityProviderAccountsView } from '@authup/client-web-components';
import type { User } from '@authup/core-kit';
import { PermissionName } from '@authup/core-kit';
import { PageMetaKey } from '@dnpm-dip/vue';
import type { PropType } from 'vue';
import { defineNuxtComponent, definePageMeta } from '#imports';

export default defineNuxtComponent({
    components: { AUserIdentityProviderAccountsView },
    props: {
        entity: {
            type: Object as PropType<User>,
            required: true,
        },
    },
    emits: ['failed'],
    setup(_props, { emit }) {
        definePageMeta({
            [PageMetaKey.REQUIRED_LOGGED_IN]: true,
            [PageMetaKey.REQUIRED_PERMISSIONS]: [
                PermissionName.IDENTITY_PROVIDER_ACCOUNT_READ,
            ],
        });

        const handleFailed = (e: Error) => {
            emit('failed', e);
        };

        return { handleFailed };
    },
});
</script>
<template>
    <AUserIdentityProviderAccountsView
        :user-id="entity.id"
        @failed="handleFailed"
    />
</template>

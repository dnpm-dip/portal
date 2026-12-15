<script lang="ts">
import { AUserAuthenticators } from '@authup/client-web-components';
import type { User } from '@authup/core-kit';
import { PermissionName } from '@authup/core-kit';
import { PageMetaKey } from '@dnpm-dip/vue';
import type { PropType } from 'vue';
import { defineNuxtComponent, definePageMeta } from '#imports';

export default defineNuxtComponent({
    components: { AUserAuthenticators },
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
                PermissionName.USER_AUTHENTICATOR_READ,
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
    <AUserAuthenticators
        :user-id="entity.id"
        @failed="handleFailed"
    />
</template>

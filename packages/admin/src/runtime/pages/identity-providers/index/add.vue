<script lang="ts">
import { AIdentityProviderForm } from '@authup/client-web-components';
import { injectStore, storeToRefs } from '@authup/client-web-kit';
import type { IdentityProvider } from '@authup/core-kit';
import { PermissionName } from '@authup/core-kit';
import { PageMetaKey, PageNavigationTopID } from '@dnpm-dip/vue';
import { defineNuxtComponent, navigateTo } from '#app';
import { definePageMeta } from '#imports';
import { provideManagedRealmCreate } from '../../../core/managed-realm';

export default defineNuxtComponent({
    components: { AIdentityProviderForm },
    emits: ['failed', 'created'],
    setup(props, { emit }) {
        definePageMeta({
            [PageMetaKey.NAVIGATION_TOP_ID]: PageNavigationTopID.ADMIN,
            [PageMetaKey.REQUIRED_LOGGED_IN]: true,
            [PageMetaKey.REQUIRED_PERMISSIONS]: [
                PermissionName.IDENTITY_PROVIDER_CREATE,
            ],
        });

        provideManagedRealmCreate('identityProvider');

        const store = injectStore();
        const { realmManagementId } = storeToRefs(store);

        const handleCreated = (e: IdentityProvider) => {
            navigateTo({ path: `/admin/identity-providers/${e.id}` });
        };

        const handleFailed = (e: Error) => {
            emit('failed', e);
        };

        return {
            realmManagementId,
            handleCreated,
            handleFailed,
        };
    },
});
</script>
<template>
    <div>
        <AIdentityProviderForm
            :key="realmManagementId"
            :realm-id="realmManagementId"
            @created="handleCreated"
            @failed="handleFailed"
        />
    </div>
</template>

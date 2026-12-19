<!--
  - Copyright (c) 2024.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->

<script lang="ts">
import { usePermissionCheck } from '@authup/client-web-kit';
import type { IdentityProvider } from '@authup/core-kit';
import { PermissionName } from '@authup/core-kit';
import {
    PageMetaKey, 
    PageNavigationTopID, 
    useToast,
} from '@dnpm-dip/vue';
import { definePageMeta } from '#imports';
import { defineNuxtComponent } from '#app';
import ASectionHeader from '../../components/ASectionHeader.vue';

export default defineNuxtComponent({
    components: { ASectionHeader },
    setup() {
        definePageMeta({
            [PageMetaKey.REQUIRED_LOGGED_IN]: true,
            [PageMetaKey.NAVIGATION_TOP_ID]: PageNavigationTopID.ADMIN,
            [PageMetaKey.REQUIRED_PERMISSIONS]: [
                PermissionName.IDENTITY_PROVIDER_UPDATE,
                PermissionName.IDENTITY_PROVIDER_DELETE,
                PermissionName.IDENTITY_PROVIDER_CREATE,
            ],
        });

        const toast = useToast();

        const canCreate = usePermissionCheck({ name: PermissionName.IDENTITY_PROVIDER_CREATE });

        const handleDeleted = (e: IdentityProvider) => {
            if (toast) {
                toast.show({ variant: 'success', body: `The identity-provider ${e.name} was successfully deleted.` });
            }
        };

        const handleFailed = (e: Error) => {
            if (toast) {
                toast.show({ variant: 'warning', body: e.message });
            }
        };

        return {
            canCreate,
            handleDeleted,
            handleFailed,
        };
    },
});
</script>
<template>
    <div>
        <ASectionHeader
            icon="fa6-solid:atom"
            overview-url="/admin/identity-providers"
            add-url="/admin/identity-providers/add"
            :add-disabled="!canCreate"
        >
            Identitätsanbieter
            <template #subtitle>
                Externe Anmeldedienste des verwalteten Realms
            </template>
        </ASectionHeader>
        <NuxtPage
            @deleted="handleDeleted"
            @failed="handleFailed"
        />
    </div>
</template>

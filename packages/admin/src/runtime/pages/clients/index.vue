<!--
  - Copyright (c) 2024.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->

<script lang="ts">
import { usePermissionCheck } from '@authup/client-web-kit';
import type { Client } from '@authup/core-kit';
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
                PermissionName.CLIENT_UPDATE,
                PermissionName.CLIENT_DELETE,
                PermissionName.CLIENT_CREATE,
            ],
        });

        const toast = useToast();

        const canCreate = usePermissionCheck({ name: PermissionName.CLIENT_CREATE });

        const handleDeleted = (e: Client) => {
            if (toast) {
                toast.show({ variant: 'success', body: `The client ${e.name} was successfully deleted.` });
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
            icon="fa6-solid:cube"
            overview-url="/admin/clients"
            add-url="/admin/clients/add"
            :add-disabled="!canCreate"
        >
            Clients
            <template #subtitle>
                Anwendungen und Dienste, die sich am Realm anmelden
            </template>
        </ASectionHeader>
        <NuxtPage
            @deleted="handleDeleted"
            @failed="handleFailed"
        />
    </div>
</template>

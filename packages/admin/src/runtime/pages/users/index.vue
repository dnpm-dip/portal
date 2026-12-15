<!--
  - Copyright (c) 2024.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->

<script lang="ts">
import { usePermissionCheck } from '@authup/client-web-kit';
import {
    PageMetaKey, 
    PageNavigationTopID, 
    useToast,
} from '@dnpm-dip/vue';
import type { User } from '@authup/core-kit';
import { PermissionName } from '@authup/core-kit';
import { definePageMeta } from '#imports';
import { defineNuxtComponent } from '#app';
import ASectionHeader from '../../components/ASectionHeader.vue';

export default defineNuxtComponent({
    components: { ASectionHeader },
    setup() {
        definePageMeta({
            [PageMetaKey.NAVIGATION_TOP_ID]: PageNavigationTopID.ADMIN,
            [PageMetaKey.REQUIRED_LOGGED_IN]: true,
            [PageMetaKey.REQUIRED_PERMISSIONS]: [
                PermissionName.USER_UPDATE,
                PermissionName.USER_CREATE,
                PermissionName.USER_DELETE,
                PermissionName.USER_READ,
            ],
        });

        const toast = useToast();

        const canCreate = usePermissionCheck({ name: PermissionName.USER_CREATE });

        const handleDeleted = (e: User) => {
            if (toast) {
                toast.show({ variant: 'success', body: `The user ${e.name} was successfully deleted.` });
            }
        };

        const handleFailed = (e: Error) => {
            if (toast) {
                toast.show({ variant: 'warning', body: e.message });
            }
        };

        return {
            canCreate,
            handleFailed,
            handleDeleted,
        };
    },
});
</script>
<template>
    <div>
        <ASectionHeader
            icon="fa6-solid:user"
            overview-url="/admin/users"
            add-url="/admin/users/add"
            :add-disabled="!canCreate"
        >
            Benutzer
            <template #subtitle>
                Personen mit Zugang zum verwalteten Realm
            </template>
        </ASectionHeader>
        <NuxtPage
            @deleted="handleDeleted"
            @failed="handleFailed"
        />
    </div>
</template>

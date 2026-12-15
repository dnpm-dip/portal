<!--
  - Copyright (c) 2024.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->

<script lang="ts">
import { injectHTTPClient } from '@authup/client-web-kit';
import type { Role } from '@authup/core-kit';
import { PermissionName } from '@authup/core-kit';
import {
    PageMetaKey,
    PageNavigationTopID,
    extendRefRecord,
    useToast,
} from '@dnpm-dip/vue';
import { defineComponent, ref } from 'vue';
import type { Ref } from 'vue';
import {
    definePageMeta,
} from '#imports';
import {
    createError,
    navigateTo,
    useRoute,
} from '#app';
import ARecordNav from '../../components/ARecordNav.vue';
import type { RecordView } from '../../components/types';

const views: RecordView[] = [
    {
        name: 'Berechtigungen',
        path: 'access/permissions',
        permissions: [
            PermissionName.ROLE_PERMISSION_CREATE,
            PermissionName.ROLE_PERMISSION_DELETE,
            PermissionName.ROLE_PERMISSION_READ,
            PermissionName.ROLE_PERMISSION_UPDATE,
        ],
    },
    {
        name: 'Benutzer',
        path: 'access/users',
        permissions: [
            PermissionName.USER_ROLE_CREATE,
            PermissionName.USER_ROLE_DELETE,
            PermissionName.USER_ROLE_READ,
            PermissionName.USER_ROLE_UPDATE,
        ],
    },
    {
        name: 'Clients',
        path: 'access/clients',
        permissions: [
            PermissionName.CLIENT_ROLE_CREATE,
            PermissionName.CLIENT_ROLE_DELETE,
            PermissionName.CLIENT_ROLE_READ,
            PermissionName.CLIENT_ROLE_UPDATE,
        ],
    },
    {
        name: 'Aktivität',
        path: 'activity',
        permissions: [PermissionName.EVENT_READ],
    },
];

export default defineComponent({
    components: { ARecordNav },
    async setup() {
        definePageMeta({
            [PageMetaKey.NAVIGATION_TOP_ID]: PageNavigationTopID.ADMIN,
            [PageMetaKey.REQUIRED_LOGGED_IN]: true,
            [PageMetaKey.REQUIRED_PERMISSIONS]: [
                PermissionName.ROLE_UPDATE,
                PermissionName.USER_ROLE_CREATE,
                PermissionName.USER_ROLE_UPDATE,
                PermissionName.USER_ROLE_DELETE,
            ],
        });

        const toast = useToast();
        const route = useRoute();
        const authup = injectHTTPClient();

        const entity = ref(null) as unknown as Ref<Role>;

        try {
            const { data } = await authup
                .role
                .getOne(route.params.id as string, undefined, { timeout: 30_000 });

            entity.value = data;
        } catch (e) {
            if (Error.isError(e)) {
                toast.showError(e);
            }

            await navigateTo({ path: '/admin/roles' });

            throw createError({});
        }

        const handleUpdated = (e: Role) => {
            if (toast) {
                toast.show({ variant: 'success', body: 'The role was successfully updated.' });
            }

            extendRefRecord(entity, e);
        };

        const handleFailed = (e: Error) => {
            if (toast) {
                toast.show({ variant: 'warning', body: e.message });
            }
        };

        return {
            entity,
            views,
            handleUpdated,
            handleFailed,
        };
    },
});
</script>
<template>
    <div>
        <h1 class="title no-border mb-3">
            <VCIcon
                name="fa6-solid:masks-theater"
                class="me-1"
            /> {{ entity.name }}
            <span class="sub-title ms-1">Details</span>
        </h1>
        <ARecordNav
            overview-url="/admin/roles"
            :entity-id="entity.id"
            :views="views"
        />
        <div>
            <NuxtPage
                :entity="entity"
                @updated="handleUpdated"
                @failed="handleFailed"
            />
        </div>
    </div>
</template>

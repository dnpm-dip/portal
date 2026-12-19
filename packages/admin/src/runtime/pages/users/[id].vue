<!--
  - Copyright (c) 2024.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->

<script lang="ts">
import { injectHTTPClient } from '@authup/client-web-kit';
import {
    PageMetaKey,
    PageNavigationTopID,
    extendRefRecord,
    useToast,
} from '@dnpm-dip/vue';
import type { User } from '@authup/core-kit';
import { PermissionName } from '@authup/core-kit';
import { defineComponent, ref } from 'vue';
import type { Ref } from 'vue';
import {
    createError,
    definePageMeta,
    navigateTo,
    useRoute,
} from '#imports';
import ARecordNav from '../../components/ARecordNav.vue';
import type { RecordView } from '../../components/types';

const views: RecordView[] = [
    {
        name: 'Rollen',
        path: 'access/roles',
        permissions: [
            PermissionName.USER_ROLE_CREATE,
            PermissionName.USER_ROLE_DELETE,
            PermissionName.USER_ROLE_READ,
            PermissionName.USER_ROLE_UPDATE,
        ],
    },
    {
        name: 'Berechtigungen',
        path: 'access/permissions',
        checker: true,
        permissions: [
            PermissionName.USER_PERMISSION_CREATE,
            PermissionName.USER_PERMISSION_DELETE,
            PermissionName.USER_PERMISSION_READ,
            PermissionName.USER_PERMISSION_UPDATE,
        ],
    },
    {
        name: 'Sitzungen',
        path: 'security/sessions',
        permissions: [PermissionName.SESSION_READ],
    },
    {
        name: 'Authentifikatoren',
        path: 'security/authenticators',
        permissions: [PermissionName.USER_AUTHENTICATOR_READ],
    },
    {
        name: 'Verknüpfte Konten',
        path: 'security/accounts',
        permissions: [PermissionName.IDENTITY_PROVIDER_ACCOUNT_READ],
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
                PermissionName.USER_UPDATE,
                PermissionName.USER_DELETE,
                PermissionName.USER_READ,
                PermissionName.USER_ROLE_CREATE,
                PermissionName.USER_ROLE_UPDATE,
                PermissionName.USER_ROLE_DELETE,
            ],
        });

        const toast = useToast();
        const route = useRoute();
        const authup = injectHTTPClient();

        const entity = ref(null) as unknown as Ref<User>;

        try {
            const { data } = await authup
                .user
                .getOne(route.params.id as string, { fields: ['+email'] }, { timeout: 30_000 });

            entity.value = data;
        } catch (e) {
            if (Error.isError(e)) {
                toast.showError(e);
            }

            await navigateTo({ path: '/admin/users' });

            throw createError({});
        }

        const handleUpdated = (e: User) => {
            if (toast) {
                toast.show({ variant: 'success', body: 'The user was successfully updated.' });
            }

            extendRefRecord(entity, e);
        };

        const handleFailed = (e: Error) => {
            if (toast) {
                toast.show({ variant: 'warning', body: e.message });
            }
        };

        return {
            views,
            entity,
            handleUpdated,
            handleFailed,
        };
    },
});
</script>
<template>
    <div v-if="entity">
        <h1 class="title no-border mb-3">
            <VCIcon
                name="fa6-solid:user"
                class="me-1"
            />
            {{ entity.name }}
            <span class="sub-title ms-1">
                Details
            </span>
        </h1>
        <ARecordNav
            overview-url="/admin/users"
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

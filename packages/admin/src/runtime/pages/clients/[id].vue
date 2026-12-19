<!--
  - Copyright (c) 2024.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->

<script lang="ts">
import { injectHTTPClient } from '@authup/client-web-kit';
import type { Client } from '@authup/core-kit';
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
            PermissionName.CLIENT_ROLE_CREATE,
            PermissionName.CLIENT_ROLE_DELETE,
            PermissionName.CLIENT_ROLE_READ,
            PermissionName.CLIENT_ROLE_UPDATE,
        ],
    },
    {
        name: 'Berechtigungen',
        path: 'access/permissions',
        checker: true,
        permissions: [
            PermissionName.CLIENT_PERMISSION_CREATE,
            PermissionName.CLIENT_PERMISSION_DELETE,
            PermissionName.CLIENT_PERMISSION_READ,
            PermissionName.CLIENT_PERMISSION_UPDATE,
        ],
    },
    {
        name: 'Scopes',
        path: 'access/scopes',
        permissions: [
            PermissionName.CLIENT_SCOPE_CREATE,
            PermissionName.CLIENT_SCOPE_DELETE,
            PermissionName.CLIENT_SCOPE_READ,
            PermissionName.CLIENT_READ,
            PermissionName.CLIENT_UPDATE,
            PermissionName.CLIENT_DELETE,
        ],
    },
    {
        name: 'Sitzungen',
        path: 'security/sessions',
        permissions: [PermissionName.SESSION_READ],
    },
    {
        name: 'Autorisierungs-URL',
        path: 'security/url',
        permissions: [
            PermissionName.CLIENT_SCOPE_CREATE,
            PermissionName.CLIENT_SCOPE_DELETE,
            PermissionName.CLIENT_SCOPE_READ,
            PermissionName.CLIENT_READ,
            PermissionName.CLIENT_UPDATE,
            PermissionName.CLIENT_DELETE,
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
                PermissionName.CLIENT_UPDATE,
            ],
        });

        const toast = useToast();
        const route = useRoute();
        const authup = injectHTTPClient();

        const entity = ref(null) as unknown as Ref<Client>;

        try {
            const { data } = await authup
                .client
                .getOne(route.params.id as string, { fields: ['+secret'] }, { timeout: 30_000 });

            entity.value = data;
        } catch (e) {
            if (Error.isError(e)) {
                toast.showError(e);
            }

            await navigateTo({ path: '/admin/clients' });

            throw createError({});
        }

        const handleUpdated = (e: Client) => {
            if (toast) {
                toast.show({ variant: 'success', body: 'The client was successfully updated.' });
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
                name="fa6-solid:cube"
                class="me-1"
            /> {{ entity.name }}
            <span class="sub-title ms-1">Details</span>
        </h1>
        <ARecordNav
            overview-url="/admin/clients"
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

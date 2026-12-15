<!--
  - Copyright (c) 2024.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->

<script lang="ts">
import type { IdentityProvider } from '@authup/core-kit';
import { PermissionName } from '@authup/core-kit';
import {
    PageMetaKey,
    PageNavigationTopID,
    extendRefRecord,
    useToast,
} from '@dnpm-dip/vue';
import { injectHTTPClient } from '@authup/client-web-kit';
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
            PermissionName.IDENTITY_PROVIDER_ROLE_CREATE,
            PermissionName.IDENTITY_PROVIDER_ROLE_DELETE,
            PermissionName.IDENTITY_PROVIDER_ROLE_READ,
            PermissionName.IDENTITY_PROVIDER_ROLE_UPDATE,
            PermissionName.IDENTITY_PROVIDER_READ,
            PermissionName.IDENTITY_PROVIDER_UPDATE,
            PermissionName.IDENTITY_PROVIDER_DELETE,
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
                PermissionName.IDENTITY_PROVIDER_UPDATE,
            ],
        });

        const toast = useToast();
        const route = useRoute();
        const authup = injectHTTPClient();

        const entity = ref(null) as unknown as Ref<IdentityProvider>;

        try {
            const { data } = await authup
                .identityProvider
                .getOne(route.params.id as string, undefined, { timeout: 30_000 });

            entity.value = data;
        } catch (e) {
            if (Error.isError(e)) {
                toast.showError(e);
            }

            await navigateTo({ path: '/admin/identity-providers' });

            throw createError({});
        }

        const handleUpdated = (e: IdentityProvider) => {
            toast.show({ variant: 'success', body: 'The identity-provider was successfully updated.' });

            extendRefRecord(entity, e);
        };

        const handleFailed = (e: Error) => {
            toast.show({ variant: 'warning', body: e.message });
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
                name="fa6-solid:atom"
                class="me-1"
            /> {{ entity.name }}
            <span class="sub-title ms-1">Details</span>
        </h1>
        <ARecordNav
            overview-url="/admin/identity-providers"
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

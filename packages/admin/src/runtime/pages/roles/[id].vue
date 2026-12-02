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
import { computed, defineComponent, ref } from 'vue';
import type { Ref } from 'vue';
import { VCNavItems } from '@vuecs/navigation';
import type { NavigationItem } from '@vuecs/navigation';
import {
    definePageMeta,
} from '#imports';
import {
    createError, 
    navigateTo, 
    useRoute,
} from '#app';

export default defineComponent({
    components: { VCNavItems },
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

        const items = computed<NavigationItem[]>(() => {
            const base = `/admin/roles/${entity.value.id}`;

            return [
                {
                    name: '', 
                    icon: 'fa6-solid:arrow-left', 
                    url: '/admin/roles', 
                },
                {
                    name: 'Allgemein', 
                    icon: 'fa6-solid:bars', 
                    url: base, 
                },
                {
                    name: 'Berechtigungen', 
                    icon: 'fa6-solid:user-secret', 
                    url: `${base}/permissions`, 
                },
                {
                    name: 'Benutzer', 
                    icon: 'fa6-solid:users', 
                    url: `${base}/users`, 
                },
            ];
        });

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
            items,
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
        <div class="mb-2">
            <VCNavItems
                :data="items"
                variant="pills"
            />
        </div>
        <div>
            <NuxtPage
                :entity="entity"
                @updated="handleUpdated"
                @failed="handleFailed"
            />
        </div>
    </div>
</template>

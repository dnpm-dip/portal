<script lang="ts">
import { usePermissionCheck } from '@authup/client-web-kit';
import { PermissionName } from '@authup/core-kit';
import { VCButton } from '@vuecs/button';
import { VCLink } from '@vuecs/link';
import { VCNavItems } from '@vuecs/navigation';
import type { NavigationItem } from '@vuecs/navigation';
import { computed, defineComponent } from 'vue';
import type { PropType } from 'vue';
import { useRoute } from 'vue-router';
import type { RecordView } from './types';

const tabs = [
    {
        key: 'access', 
        name: 'Zugriff', 
        icon: 'fa6-solid:key', 
    },
    {
        key: 'security', 
        name: 'Sicherheit', 
        icon: 'fa6-solid:shield-halved', 
    },
    {
        key: 'activity', 
        name: 'Aktivität', 
        icon: 'fa6-solid:list-ul', 
    },
];

/**
 * The navigation of a record page, grouped like Authup's console: overview,
 * access, security and activity, then the views of the open group.
 */
export default defineComponent({
    components: { VCButton, VCNavItems },
    props: {
        /** The section's list, e.g. `/admin/users`. */
        overviewUrl: {
            type: String,
            required: true,
        },
        entityId: {
            type: String,
            required: true,
        },
        views: {
            type: Array as PropType<RecordView[]>,
            required: true,
        },
    },
    setup(props) {
        const route = useRoute();
        const base = computed(() => `${props.overviewUrl}/${props.entityId}`);

        const hasCheckGrant = usePermissionCheck({ name: PermissionName.PERMISSION_CHECK });
        const canReadPermissions = usePermissionCheck({
            name: [
                PermissionName.PERMISSION_READ,
                PermissionName.PERMISSION_UPDATE,
                PermissionName.PERMISSION_DELETE,
            ],
        });
        const canCheck = computed(() => hasCheckGrant.value && canReadPermissions.value);

        const checks = props.views.map((view) => ({
            view,
            allowed: usePermissionCheck({ name: view.permissions }),
        }));
        const visible = computed(() => checks
            .filter(({ view, allowed }) => allowed.value || (view.checker && canCheck.value))
            .map(({ view }) => ({ ...view, url: `${base.value}/${view.path}` })));

        const groups = computed(() => tabs
            .map((tab) => ({
                ...tab,
                views: visible.value.filter((view) => view.path === tab.key || view.path.startsWith(`${tab.key}/`)),
            }))
            .filter((tab) => tab.views.length > 0));

        const items = computed<NavigationItem[]>(() => [
            {
                name: '',
                icon: 'fa6-solid:arrow-left',
                url: props.overviewUrl,
            },
            {
                name: 'Überblick',
                icon: 'fa6-solid:bars',
                url: base.value,
            },
            ...groups.value.map((tab) => ({
                name: tab.name,
                icon: tab.icon,
                url: tab.views[0]?.url,
                activeMatch: `${base.value}/${tab.key}`,
            })),
        ]);

        const siblings = computed(() => {
            const open = groups.value.find(({ key }) => route.path.startsWith(`${base.value}/${key}`));

            return open && open.views.length > 1 ? open.views : [];
        });

        return {
            items,
            route,
            siblings,
            VCLink,
        };
    },
});
</script>
<template>
    <div class="mb-4 flex flex-col gap-3">
        <VCNavItems
            :data="items"
            variant="pills"
        />
        <nav
            v-if="siblings.length > 0"
            class="flex flex-wrap gap-2"
        >
            <VCButton
                v-for="view in siblings"
                :key="view.path"
                :as="VCLink"
                :to="view.url"
                size="sm"
                :color="view.url === route.path ? 'primary' : 'neutral'"
                :variant="view.url === route.path ? 'solid' : 'outline'"
                :aria-current="view.url === route.path ? 'page' : undefined"
            >
                {{ view.name }}
            </VCButton>
        </nav>
    </div>
</template>

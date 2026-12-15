<script lang="ts">
import { AColorModeSwitcher } from '@authup/client-web-components';
import { VCNavItems } from '@vuecs/navigation';
import { VCDrawer } from '@vuecs/overlays';
import { useColorMode, useRoute, watch } from '#imports';
import { defineNuxtComponent } from '#app';
import { LayoutDrawerNavigationRegistryId, useTopNavigation } from '../core';
import PageSidebar from './sidebar.vue';

export default defineNuxtComponent({
    components: {
        AColorModeSwitcher,
        PageSidebar,
        VCDrawer,
        VCNavItems,
    },
    props: {
        open: {
            type: Boolean,
            default: false,
        },
    },
    emits: { 'update:open': (value: boolean) => typeof value === 'boolean' },
    setup(_props, { emit }) {
        const route = useRoute();

        // a selected entry navigates; the drawer must not cover the page it opened
        watch(() => route.fullPath, () => emit('update:open', false));

        const { items: topItems, watch: topItemsWatch } = useTopNavigation();
        const { isDark } = useColorMode();

        return {
            isDark,
            registryId: LayoutDrawerNavigationRegistryId,
            setOpen: (value: boolean) => emit('update:open', value),
            topItems,
            topItemsWatch,
        };
    },
});
</script>
<template>
    <VCDrawer
        class="page-navigation-drawer"
        side="left"
        :open="open"
        title="Navigation"
        close-label="Navigation schließen"
        @update:open="setOpen"
    >
        <PageSidebar
            class="flex min-h-0 grow flex-col"
            :drawer="true"
        >
            <template #top>
                <div class="navigation-drawer-section">
                    <div class="navigation-drawer-label">
                        Bereiche
                    </div>
                    <VCNavItems
                        class="flex flex-col list-none"
                        :data="topItems"
                        :watch="topItemsWatch"
                        variant="pills"
                        orientation="vertical"
                        registry
                        :registry-id="registryId"
                    />
                </div>
            </template>
            <template #bottom>
                <div class="navigation-drawer-gadgets">
                    <AColorModeSwitcher
                        v-model:dark="isDark"
                        class="navigation-drawer-gadget"
                    >
                        <span>{{ isDark ? 'Heller Modus' : 'Dunkler Modus' }}</span>
                    </AColorModeSwitcher>
                </div>
            </template>
        </PageSidebar>
    </VCDrawer>
</template>

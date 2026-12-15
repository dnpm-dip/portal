<script lang="ts">
import { AColorModeSwitcher } from '@authup/client-web-components';
import { VCNavItems } from '@vuecs/navigation';
import { VCIcon } from '@vuecs/icon';
import { useColorMode } from '#imports';
import { defineNuxtComponent } from '#app';
import { LayoutTopNavigationRegistryId, useTopNavigation } from '../core';
import LogoSvg from './svg/LogoSvg.vue';

export default defineNuxtComponent({
    components: {
        AColorModeSwitcher,
        LogoSvg,
        VCNavItems,
        VCIcon,
    },
    props: {
        navigationOpen: {
            type: Boolean,
            default: false,
        },
    },
    emits: ['openNavigation'],
    setup() {
        const { items: topItems, watch: topItemsWatch } = useTopNavigation();
        const { isDark } = useColorMode();

        return {
            topItems,
            topItemsWatch,
            topRegistryId: LayoutTopNavigationRegistryId,
            isDark,
        };
    },
});
</script>
<template>
    <div>
        <header class="page-header fixed-top">
            <div class="header-title">
                <button
                    type="button"
                    class="navigation-trigger"
                    aria-haspopup="dialog"
                    :aria-expanded="navigationOpen"
                    aria-label="Navigation öffnen"
                    @click="$emit('openNavigation')"
                >
                    <VCIcon name="fa6-solid:bars" />
                </button>
                <div class="logo">
                    <LogoSvg :height="30" />
                    <span>DIP</span>
                </div>
            </div>

            <!-- Hidden on small screens: the navigation drawer carries these. -->
            <nav class="page-navbar">
                <div
                    id="page-navbar"
                    class="navbar-content flex grow items-center"
                >
                    <VCNavItems
                        class="flex flex-row list-none"
                        :data="topItems"
                        :watch="topItemsWatch"
                        registry
                        :registry-id="topRegistryId"
                    />

                    <ul class="flex flex-row list-none vc-nav-items navbar-gadgets">
                        <li class="vc-nav-item">
                            <AColorModeSwitcher
                                v-model:dark="isDark"
                                class="vc-nav-link"
                            />
                        </li>
                    </ul>
                </div>
            </nav>
        </header>
    </div>
</template>

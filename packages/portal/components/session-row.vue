<script lang="ts">
import { StoreAuthStatus, injectStore, storeToRefs } from '@authup/client-web-kit';
import { VCIcon } from '@vuecs/icon';
import { computed } from '#imports';
import { defineNuxtComponent } from '#app';
import { useAccountConsoleURL } from '../core';

export default defineNuxtComponent({
    components: { VCIcon },
    setup() {
        const store = injectStore();
        const {
            status,
            user,
        } = storeToRefs(store);

        const authenticated = computed(() => status.value === StoreAuthStatus.AUTHENTICATED && !!user.value);
        const userName = computed(() => (user.value ? user.value.displayName || user.value.name : ''));

        // Leaves the portal: self-service (profile, password, authenticators,
        // sessions, applications) lives in Authup's account console on the IdP
        // origin, so this is a plain anchor rather than a <NuxtLink>.
        const accountURL = useAccountConsoleURL()();

        return {
            accountURL,
            authenticated,
            userName,
        };
    },
});
</script>
<template>
    <div
        v-if="authenticated"
        class="sidebar-session"
    >
        <component
            :is="accountURL ? 'a' : 'div'"
            :href="accountURL"
            class="sidebar-session-account"
        >
            <VCIcon
                name="fa6-solid:circle-user"
                class="user-glyph"
            />
            <span class="sidebar-session-label">
                <span class="sidebar-session-name">{{ userName }}</span>
                <span
                    v-if="accountURL"
                    class="sidebar-session-hint"
                >Konto verwalten</span>
            </span>
        </component>
        <NuxtLink
            to="/logout"
            class="sidebar-session-logout"
            aria-label="Abmelden"
            title="Abmelden"
        >
            <VCIcon name="fa6-solid:power-off" />
        </NuxtLink>
    </div>
</template>

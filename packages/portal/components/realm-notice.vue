<script lang="ts">
import { injectStore, storeToRefs } from '@authup/client-web-kit';
import { VCButton } from '@vuecs/button';
import { VCAlert } from '@vuecs/elements';
import { defineNuxtComponent } from '#app';
import { computed, useRoute } from '#imports';
import { isAdminPath, useManagedRealmSwitch } from '../core';

export default defineNuxtComponent({
    components: { VCAlert, VCButton },
    setup() {
        const store = injectStore();
        const switchRealm = useManagedRealmSwitch();
        const { realm, realmManagement } = storeToRefs(store);
        const route = useRoute();

        const labelOf = (input: { name: string, displayName?: string | null } | null | undefined) => (input ?
            input.displayName || input.name :
            '');

        return {
            managedLabel: computed(() => labelOf(realmManagement.value)),
            ownLabel: computed(() => labelOf(realm.value)),
            reset: () => {
                if (realm.value) {
                    void switchRealm(realm.value);
                }
            },
            visible: computed(() => isAdminPath(route.path) &&
                !!realm.value &&
                !!realmManagement.value &&
                realm.value.id !== realmManagement.value.id),
        };
    },
});
</script>
<template>
    <VCAlert
        v-if="visible"
        class="realm-notice"
        color="warning"
        variant="soft"
        size="sm"
        align="center"
        role="status"
    >
        <span>Sie verwalten <strong>{{ managedLabel }}</strong>, nicht Ihren eigenen Realm.</span>
        <template #actions>
            <VCButton
                size="xs"
                color="warning"
                variant="outline"
                @click="reset"
            >
                Zurück zu {{ ownLabel }}
            </VCButton>
        </template>
    </VCAlert>
</template>

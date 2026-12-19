<script lang="ts">
import { ARealmPicker } from '@authup/client-web-components';
import {
    injectHTTPClient,
    injectStore,
    storeToRefs,
    usePermissionCheck,
} from '@authup/client-web-kit';
import type { Realm } from '@authup/core-kit';
import { PermissionName } from '@authup/core-kit';
import { VCButton } from '@vuecs/button';
import { VCIcon } from '@vuecs/icon';
import {
    VCModal,
    VCModalClose,
    VCModalContent,
    VCModalTitle,
} from '@vuecs/overlays';
import { defineNuxtComponent } from '#app';
import {
    computed,
    onMounted,
    ref,
    watch,
} from '#imports';
import { readRecentRealms, rememberRealms, useManagedRealmSwitch } from '../core';

export default defineNuxtComponent({
    components: {
        ARealmPicker,
        VCButton,
        VCIcon,
        VCModal,
        VCModalClose,
        VCModalContent,
        VCModalTitle,
    },
    setup() {
        const client = injectHTTPClient();
        const store = injectStore();
        const switchRealm = useManagedRealmSwitch();
        const {
            realmId,
            realmManagement,
            userId,
        } = storeToRefs(store);

        const labelOf = (input: { name: string, displayName?: string | null }) => input.displayName || input.name;

        const canRead = usePermissionCheck({ name: PermissionName.REALM_READ });
        const several = ref(false);

        const probe = async () => {
            if (!canRead.value) {
                several.value = false;

                return;
            }

            try {
                const { data } = await client.realm.getMany({ pagination: { limit: 2 } });

                several.value = data.length > 1;
            } catch {
                // unknown, so the dialog stays reachable: its list reads again
                several.value = true;
            }
        };

        onMounted(() => {
            watch(canRead, probe, { immediate: true });
        });

        const open = ref(false);
        const recent = ref<Realm[]>([]);

        const loadRecent = async () => {
            const ids = userId.value ?
                readRecentRealms(userId.value).filter((id) => id !== realmManagement.value?.id) :
                [];

            if (ids.length === 0) {
                recent.value = [];

                return;
            }

            try {
                const { data } = await client.realm.getMany({ filters: { id: ids } });

                recent.value = ids.flatMap((id) => data.filter((realm) => realm.id === id));
            } catch {
                // a shortcut only: the list below has every realm
                recent.value = [];
            }
        };

        const show = () => {
            open.value = true;
            void loadRecent();
        };

        const select = (realm: Realm) => {
            if (userId.value) {
                const previous = realmManagement.value ? [realmManagement.value.id] : [];

                rememberRealms(userId.value, ...previous, realm.id);
            }

            open.value = false;
            void switchRealm(realm);
        };

        return {
            currentId: computed(() => realmManagement.value?.id),
            label: computed(() => (realmManagement.value ? labelOf(realmManagement.value) : '')),
            labelOf,
            open,
            realmId,
            recent,
            select,
            several,
            show,
        };
    },
});
</script>
<template>
    <div class="sidebar-realm">
        <div class="sidebar-realm-label">
            <span class="sidebar-realm-caption">Verwalteter Realm</span>
            <span
                class="sidebar-realm-name"
                :title="label"
            >{{ label }}</span>
        </div>
        <VCButton
            v-if="several"
            size="xs"
            color="neutral"
            variant="outline"
            aria-haspopup="dialog"
            :aria-label="`Realm wechseln: ${label}`"
            @click="show"
        >
            <VCIcon name="fa6-solid:right-left" /> Wechseln
        </VCButton>

        <VCModal v-model:open="open">
            <VCModalContent>
                <div class="flex items-center justify-between border-b border-border px-4 py-3">
                    <VCModalTitle class="mb-0 text-base font-semibold">
                        Realm wechseln
                    </VCModalTitle>
                    <VCModalClose class="border-0 bg-transparent text-fg-muted hover:text-fg" />
                </div>
                <div class="px-4 py-3">
                    <div
                        v-if="recent.length > 0"
                        class="mb-3"
                    >
                        <div class="mb-1 text-xs text-fg-muted">
                            Zuletzt verwendet
                        </div>
                        <div class="flex flex-wrap gap-2">
                            <VCButton
                                v-for="realm in recent"
                                :key="realm.id"
                                size="sm"
                                color="neutral"
                                variant="outline"
                                @click="select(realm)"
                            >
                                {{ labelOf(realm) }}
                            </VCButton>
                        </div>
                    </div>

                    <div class="a-realm-switcher-list">
                        <ARealmPicker
                            layout="list"
                            :auto-select-single="false"
                            :remote-search="true"
                            :focus-search="true"
                            :search-threshold="-1"
                            :pinned-id="currentId"
                            @select="select"
                        >
                            <template #item="props">
                                <button
                                    type="button"
                                    class="a-realm-switcher-option"
                                    :aria-current="props?.realm.id === currentId ? 'true' : undefined"
                                    @click.prevent="props?.select()"
                                >
                                    <span class="a-realm-switcher-option-name">{{ props ? labelOf(props.realm) : '' }}</span>
                                    <span
                                        v-if="props?.realm.id === realmId"
                                        class="text-xs font-normal text-fg-muted"
                                    >eigener</span>
                                    <VCIcon
                                        v-if="props?.realm.id === currentId"
                                        name="fa6-solid:check"
                                        class="a-realm-switcher-option-check"
                                    />
                                </button>
                            </template>
                        </ARealmPicker>
                    </div>
                </div>
            </VCModalContent>
        </VCModal>
    </div>
</template>

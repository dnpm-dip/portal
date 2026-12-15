<script lang="ts">

import {
    AIdentityProviderLdapForm,
    AIdentityProviderOAuth2Form,
    IDENTITY_PROVIDER_ROLE_MAPPING_JUNCTION,
    buildActivitySummary,
    buildJunctionSummary,
} from '@authup/client-web-components';
import type { IdentityProvider } from '@authup/core-kit';
import { EntityType, PermissionName } from '@authup/core-kit';
import { PageMetaKey } from '@dnpm-dip/vue';
import type { PropType } from 'vue';
import { useRuntimeConfig } from '#app';
import { defineNuxtComponent, definePageMeta } from '#imports';
import ARecordSummary from '../../../components/ARecordSummary.vue';

const summaries = {
    roles: buildJunctionSummary(IDENTITY_PROVIDER_ROLE_MAPPING_JUNCTION),
    activity: buildActivitySummary(EntityType.IDENTITY_PROVIDER),
};

export default defineNuxtComponent({
    components: {
        ARecordSummary,
        AIdentityProviderLdapForm,
        AIdentityProviderOAuth2Form,
    },
    props: {
        entity: {
            type: Object as PropType<IdentityProvider>,
            required: true,
        },
    },
    emits: ['updated', 'failed'],
    setup(_props, { emit }) {
        definePageMeta({
            [PageMetaKey.REQUIRED_LOGGED_IN]: true,
            [PageMetaKey.REQUIRED_PERMISSIONS]: [
                PermissionName.IDENTITY_PROVIDER_UPDATE,
            ],
        });

        const handleUpdated = (e: IdentityProvider) => {
            emit('updated', e);
        };

        const handleFailed = (e: Error) => {
            emit('failed', e);
        };

        const runtimeConfig = useRuntimeConfig();

        return {
            PermissionName,
            summaries,
            apiUrl: runtimeConfig.public.apiUrl,
            handleUpdated,
            handleFailed,
        };
    },
});
</script>
<template>
    <div class="flex flex-col gap-6">
        <div class="grid grid-cols-[repeat(auto-fit,minmax(12rem,1fr))] gap-4">
            <ARecordSummary
                label="Rollen"
                :entity-id="entity.id"
                :load="summaries.roles"
                :permissions="[
                    PermissionName.IDENTITY_PROVIDER_ROLE_READ,
                    PermissionName.IDENTITY_PROVIDER_READ,
                    PermissionName.IDENTITY_PROVIDER_UPDATE,
                    PermissionName.IDENTITY_PROVIDER_DELETE,
                ]"
                :to="`/admin/identity-providers/${entity.id}/access/roles`"
            />
            <ARecordSummary
                label="Letzte Aktivität"
                :entity-id="entity.id"
                :load="summaries.activity"
                :permissions="[PermissionName.EVENT_READ]"
                :to="`/admin/identity-providers/${entity.id}/activity`"
            />
        </div>

        <template v-if="entity.protocol === 'ldap'">
            <AIdentityProviderLdapForm
                :entity="entity"
                :realm-id="entity.realmId"
                @updated="handleUpdated"
                @failed="handleFailed"
            />
        </template>
        <template v-else>
            <AIdentityProviderOAuth2Form
                :api-url="apiUrl"
                :entity="entity"
                :realm-id="entity.realmId"
                @updated="handleUpdated"
                @failed="handleFailed"
            />
        </template>
    </div>
</template>

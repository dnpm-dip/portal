<script lang="ts">

import {
    AClientForm,
    CLIENT_PERMISSION_JUNCTION,
    CLIENT_ROLE_JUNCTION,
    CLIENT_SCOPE_JUNCTION,
    buildActivitySummary,
    buildJunctionSummary,
} from '@authup/client-web-components';
import type { Client } from '@authup/core-kit';
import { EntityType, PermissionName } from '@authup/core-kit';
import { PageMetaKey } from '@dnpm-dip/vue';
import type { PropType } from 'vue';
import { defineNuxtComponent, definePageMeta } from '#imports';
import ARecordSummary from '../../../components/ARecordSummary.vue';

const summaries = {
    roles: buildJunctionSummary(CLIENT_ROLE_JUNCTION),
    permissions: buildJunctionSummary(CLIENT_PERMISSION_JUNCTION),
    scopes: buildJunctionSummary(CLIENT_SCOPE_JUNCTION),
    activity: buildActivitySummary(EntityType.CLIENT),
};

export default defineNuxtComponent({
    components: { ARecordSummary, AClientForm },
    props: {
        entity: {
            type: Object as PropType<Client>,
            required: true,
        },
    },
    emits: ['updated', 'failed'],
    setup(_props, { emit }) {
        definePageMeta({ [PageMetaKey.REQUIRED_LOGGED_IN]: true });

        const handleUpdated = (e: Client) => {
            emit('updated', e);
        };

        const handleFailed = (e: Error) => {
            emit('failed', e);
        };

        return {
            PermissionName,
            summaries,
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
                    PermissionName.CLIENT_ROLE_READ,
                    PermissionName.CLIENT_ROLE_UPDATE,
                    PermissionName.CLIENT_ROLE_DELETE,
                ]"
                :to="`/admin/clients/${entity.id}/access/roles`"
            />
            <ARecordSummary
                label="Berechtigungen"
                :entity-id="entity.id"
                :load="summaries.permissions"
                :permissions="[
                    PermissionName.CLIENT_PERMISSION_CREATE,
                    PermissionName.CLIENT_PERMISSION_DELETE,
                ]"
                :to="`/admin/clients/${entity.id}/access/permissions`"
            />
            <ARecordSummary
                label="Scopes"
                :entity-id="entity.id"
                :load="summaries.scopes"
                :permissions="[
                    PermissionName.CLIENT_SCOPE_READ,
                    PermissionName.CLIENT_READ,
                    PermissionName.CLIENT_UPDATE,
                    PermissionName.CLIENT_DELETE,
                ]"
                :to="`/admin/clients/${entity.id}/access/scopes`"
            />
            <ARecordSummary
                label="Letzte Aktivität"
                :entity-id="entity.id"
                :load="summaries.activity"
                :permissions="[PermissionName.EVENT_READ]"
                :to="`/admin/clients/${entity.id}/activity`"
            />
        </div>

        <AClientForm
            :entity="entity"
            :realm-id="entity.realmId"
            @updated="handleUpdated"
            @failed="handleFailed"
        />
    </div>
</template>

<script lang="ts">

import {
    ARoleForm,
    ROLE_CLIENT_JUNCTION,
    ROLE_PERMISSION_JUNCTION,
    ROLE_USER_JUNCTION,
    buildActivitySummary,
    buildJunctionSummary,
} from '@authup/client-web-components';
import type { Role } from '@authup/core-kit';
import { EntityType, PermissionName } from '@authup/core-kit';
import { PageMetaKey } from '@dnpm-dip/vue';
import type { PropType } from 'vue';
import { defineNuxtComponent, definePageMeta } from '#imports';
import ARecordSummary from '../../../components/ARecordSummary.vue';

const summaries = {
    permissions: buildJunctionSummary(ROLE_PERMISSION_JUNCTION),
    users: buildJunctionSummary(ROLE_USER_JUNCTION),
    clients: buildJunctionSummary(ROLE_CLIENT_JUNCTION),
    activity: buildActivitySummary(EntityType.ROLE),
};

export default defineNuxtComponent({
    components: { ARecordSummary, ARoleForm },
    props: {
        entity: {
            type: Object as PropType<Role>,
            required: true,
        },
    },
    emits: ['updated', 'failed'],
    setup(_props, { emit }) {
        definePageMeta({ [PageMetaKey.REQUIRED_LOGGED_IN]: true });

        const handleUpdated = (e: Role) => {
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
                label="Berechtigungen"
                :entity-id="entity.id"
                :load="summaries.permissions"
                :permissions="[
                    PermissionName.ROLE_PERMISSION_DELETE,
                    PermissionName.ROLE_PERMISSION_READ,
                ]"
                :to="`/admin/roles/${entity.id}/access/permissions`"
            />
            <ARecordSummary
                label="Benutzer"
                :entity-id="entity.id"
                :load="summaries.users"
                :permissions="[
                    PermissionName.USER_ROLE_READ,
                    PermissionName.USER_ROLE_CREATE,
                    PermissionName.USER_ROLE_UPDATE,
                ]"
                :to="`/admin/roles/${entity.id}/access/users`"
            />
            <ARecordSummary
                label="Clients"
                :entity-id="entity.id"
                :load="summaries.clients"
                :permissions="[
                    PermissionName.CLIENT_ROLE_READ,
                    PermissionName.CLIENT_ROLE_UPDATE,
                    PermissionName.CLIENT_ROLE_DELETE,
                ]"
                :to="`/admin/roles/${entity.id}/access/clients`"
            />
            <ARecordSummary
                label="Letzte Aktivität"
                :entity-id="entity.id"
                :load="summaries.activity"
                :permissions="[PermissionName.EVENT_READ]"
                :to="`/admin/roles/${entity.id}/activity`"
            />
        </div>

        <ARoleForm
            :entity="entity"
            @update="handleUpdated"
            @failed="handleFailed"
        />
    </div>
</template>

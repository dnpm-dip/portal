<script lang="ts">

import {
    AUserForm,
    AUserPasswordForm,
    USER_PERMISSION_JUNCTION,
    USER_ROLE_JUNCTION,
    buildActivitySummary,
    buildJunctionSummary,
    summarizeUserAuthenticators,
    summarizeUserIdentityProviderAccounts,
    summarizeUserSessions,
} from '@authup/client-web-components';
import type { User } from '@authup/core-kit';
import { EntityType, PermissionName } from '@authup/core-kit';
import { PageMetaKey } from '@dnpm-dip/vue';
import { VCButton } from '@vuecs/button';
import { VCFormSection } from '@vuecs/forms';
import { VCModal, VCModalContent, VCModalTitle } from '@vuecs/overlays';
import type { PropType } from 'vue';
import {
    defineNuxtComponent,
    definePageMeta,
    ref,
} from '#imports';
import ARecordSummary from '../../../components/ARecordSummary.vue';

const summaries = {
    roles: buildJunctionSummary(USER_ROLE_JUNCTION),
    permissions: buildJunctionSummary(USER_PERMISSION_JUNCTION),
    sessions: summarizeUserSessions,
    authenticators: summarizeUserAuthenticators,
    accounts: summarizeUserIdentityProviderAccounts,
    activity: buildActivitySummary(EntityType.USER),
};

export default defineNuxtComponent({
    components: {
        ARecordSummary,
        AUserForm,
        AUserPasswordForm,
        VCButton,
        VCFormSection,
        VCModal,
        VCModalContent,
        VCModalTitle,
    },
    props: {
        entity: {
            type: Object as PropType<User>,
            required: true,
        },
    },
    emits: ['updated', 'failed'],
    async setup(_props, { emit }) {
        definePageMeta({ [PageMetaKey.REQUIRED_LOGGED_IN]: true });

        const passwordOpen = ref(false);
        const passwordForm = ref<InstanceType<typeof AUserPasswordForm>>();
        const sessionsRevision = ref(0);

        // closing unmounts the form, and with it the answer to a running request
        const setPasswordOpen = (open: boolean) => {
            if (open || !passwordForm.value?.busy) {
                passwordOpen.value = open;
            }
        };

        const handleUpdated = (e: User) => {
            emit('updated', e);
        };

        const handlePasswordUpdated = (e: User) => {
            passwordOpen.value = false;
            // the server ended the account's other sessions
            sessionsRevision.value += 1;
            emit('updated', e);
        };

        const handleFailed = (e: Error) => {
            emit('failed', e);
        };

        return {
            PermissionName,
            summaries,
            passwordForm,
            passwordOpen,
            sessionsRevision,
            setPasswordOpen,
            handlePasswordUpdated,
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
                    PermissionName.USER_ROLE_READ,
                    PermissionName.USER_ROLE_CREATE,
                    PermissionName.USER_ROLE_UPDATE,
                ]"
                :to="`/admin/users/${entity.id}/access/roles`"
            />
            <ARecordSummary
                label="Berechtigungen"
                :entity-id="entity.id"
                :load="summaries.permissions"
                :permissions="[
                    PermissionName.USER_PERMISSION_CREATE,
                    PermissionName.USER_PERMISSION_DELETE,
                    PermissionName.USER_PERMISSION_READ,
                ]"
                :to="`/admin/users/${entity.id}/access/permissions`"
            />
            <ARecordSummary
                :key="`sessions-${sessionsRevision}`"
                label="Sitzungen"
                :entity-id="entity.id"
                :load="summaries.sessions"
                :permissions="[PermissionName.SESSION_READ]"
                :to="`/admin/users/${entity.id}/security/sessions`"
            />
            <ARecordSummary
                label="Authentifikatoren"
                :entity-id="entity.id"
                :load="summaries.authenticators"
                :permissions="[PermissionName.USER_AUTHENTICATOR_READ]"
                :to="`/admin/users/${entity.id}/security/authenticators`"
            />
            <ARecordSummary
                label="Verknüpfte Konten"
                :entity-id="entity.id"
                :load="summaries.accounts"
                :permissions="[PermissionName.IDENTITY_PROVIDER_ACCOUNT_READ]"
                :to="`/admin/users/${entity.id}/security/accounts`"
            />
            <ARecordSummary
                label="Letzte Aktivität"
                :entity-id="entity.id"
                :load="summaries.activity"
                :permissions="[PermissionName.EVENT_READ]"
                :to="`/admin/users/${entity.id}/activity`"
            />
        </div>

        <AUserForm
            :entity="entity"
            :realm-id="entity.realmId"
            @updated="handleUpdated"
            @failed="handleFailed"
        />

        <VCFormSection
            title-tag="h2"
            title="Passwort"
            description="Ein neues Passwort für das Konto setzen."
        >
            <div class="vc-form-section-full flex items-center justify-between gap-4 py-3">
                <span class="text-xs text-fg-muted">Eine Änderung beendet die Sitzungen des Kontos, außer der, aus der sie erfolgt.</span>
                <VCButton
                    type="button"
                    size="sm"
                    color="neutral"
                    variant="outline"
                    @click="passwordOpen = true"
                >
                    Passwort ändern…
                </VCButton>
            </div>
        </VCFormSection>

        <VCModal
            :open="passwordOpen"
            @update:open="setPasswordOpen"
        >
            <VCModalContent>
                <VCModalTitle class="mb-3">
                    Passwort
                </VCModalTitle>
                <AUserPasswordForm
                    :id="entity.id"
                    ref="passwordForm"
                    @updated="handlePasswordUpdated"
                    @failed="handleFailed"
                />
            </VCModalContent>
        </VCModal>
    </div>
</template>

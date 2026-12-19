<script setup lang="ts">
import { usePermissionCheckState } from '@authup/client-web-kit';
import {
    DPatientDirectory,
    DSimilarityEntryButton,
    PageMetaKey,
    usePatientDirectoryStore,
    useQueryFilterStore,
    useToast,
} from '@dnpm-dip/vue';
import { VCButton } from '@vuecs/button';
import { VCIcon } from '@vuecs/icon';
import { computed, ref } from 'vue';
import { definePageMeta, navigateTo } from '#imports';
import { injectHTTPClient } from '../../core/http-client';
import { PermissionName } from '../../domains';

definePageMeta({
    [PageMetaKey.NAVIGATION_TOP_ID]: 'mtb',
    [PageMetaKey.NAVIGATION_SIDE_ID]: 'mtb-patients',
    [PageMetaKey.REQUIRED_LOGGED_IN]: true,
});

const { allowed: directoryRead, settled: directorySettled } = usePermissionCheckState({ name: PermissionName.PATIENT_DIRECTORY_READ });
const { allowed: recordRead, settled: recordSettled } = usePermissionCheckState({ name: PermissionName.PATIENT_RECORD_READ });
const { allowed: summaryRead } = usePermissionCheckState({ name: PermissionName.RESULT_SUMMARY_READ });
const { similarity } = injectHTTPClient();
const directoryStore = usePatientDirectoryStore();
const filterStore = useQueryFilterStore();
const toast = useToast();
const canEvaluate = computed(() => directoryRead.value && recordRead.value && summaryRead.value && !!directoryStore.sessions.mtb);
const opening = ref(false);

async function openEvaluation() {
    if (opening.value) {
        return;
    }

    opening.value = true;

    try {
        const session = await directoryStore.ensureSession('mtb');

        if (session) {
            filterStore.reset();
            filterStore.resetActive();
            await navigateTo({ path: `/mtb/query/${session.id}/summary` });
        }
    } catch (error) {
        toast.showError(Error.isError(error) ? error : new Error('Die Abfrage konnte nicht geöffnet werden.'));
    } finally {
        opening.value = false;
    }
}
</script>
<template>
    <main lang="de">
        <header class="mb-4 flex items-center gap-2 sm:gap-4">
            <span
                class="flex size-10 sm:size-12 shrink-0 items-center justify-center rounded-xl
                       bg-gradient-to-br from-primary-500 to-primary-700 text-xl text-on-primary shadow-md"
            >
                <VCIcon name="fa6-solid:users" />
            </span>
            <div class="min-w-0">
                <h1 class="mb-0 text-xl sm:text-2xl font-bold tracking-tight">
                    Eigene Fälle
                </h1>
                <p class="mb-0 text-sm text-fg-muted">
                    Molekulares Tumorboard · eigener Standort
                </p>
            </div>
            <VCButton
                v-if="canEvaluate"
                type="button"
                size="sm"
                color="neutral"
                variant="soft"
                class="ms-auto shrink-0"
                title="Alle Patienten des eigenen Standorts in der Abfrage öffnen, um sie z. B. nach Kohorte zu filtern"
                :disabled="opening"
                @click="openEvaluation"
            >
                <VCIcon name="fa6-solid:layer-group" />
                Nach Kohorte auswerten
            </VCButton>
        </header>
        <DPatientDirectory
            v-if="directorySettled && recordSettled"
            use-case="mtb"
            :has-permission="directoryRead && recordRead"
        >
            <template #actions="{ match, returnTo }">
                <DSimilarityEntryButton
                    :api="similarity"
                    use-case="MTB"
                    :to="`/mtb/similarity/${encodeURIComponent(match.id)}`"
                    :return-to="returnTo"
                    :managing-site="match.managingSite"
                    size="sm"
                />
            </template>
        </DPatientDirectory>
    </main>
</template>

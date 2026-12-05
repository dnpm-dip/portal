<script setup lang="ts">
import type { ISimilarityAPI, UseCase } from '@dnpm-dip/http-kit';
import { onMounted, ref, resolveComponent } from 'vue';
import { VCButton } from '@vuecs/button';
import { useSimilarityWorkspaceStore } from '../../stores/similarity-workspace';
import { injectHTTPClient } from '../../core';

const props = defineProps<{
    api: ISimilarityAPI,
    useCase: UseCase | Lowercase<UseCase>,
    patientId: string,
    managingSite?: string | { code: string } | null,
    size?: 'xs' | 'sm'
}>();
const store = useSimilarityWorkspaceStore();
const http = injectHTTPClient();
const NuxtLink = resolveComponent('NuxtLink');
const returnTo = ref<string>();

onMounted(async () => {
    const match = window.location.pathname.match(/^(\/(?:mtb|rd)\/query\/[^/]+\/patients)(?:\/[^/]+.*)?$/);

    if (match) {
        returnTo.value = `${match[1]}/${encodeURIComponent(props.patientId)}`;
    }

    await Promise.all([store.ensureConfig(props.api, props.useCase), store.ensureLocalSite(http.site, props.useCase)]);
});
</script>
<template>
    <VCButton
        v-if="store.isEntryVisible(useCase, managingSite)"
        :as="NuxtLink"
        :to="`/${useCase.toLowerCase()}/similarity/${encodeURIComponent(patientId)}${returnTo ? `?from=${encodeURIComponent(returnTo)}` : ''}`"
        color="neutral"
        variant="soft"
        :size="size ?? 'sm'"
    >
        Ähnliche Patienten
    </VCButton>
</template>

<script setup lang="ts">
import type { ISimilarityAPI, UseCase } from '@dnpm-dip/http-kit';
import { onMounted, resolveComponent } from 'vue';
import { VCButton } from '@vuecs/button';
import { useSimilarityWorkspaceStore } from '../../stores/similarity-workspace';
import { injectHTTPClient } from '../../core';

const props = defineProps<{
    api: ISimilarityAPI,
    useCase: UseCase | Lowercase<UseCase>,
    patientId: string,
    managingSite?: string | { code: string } | null
}>();
const store = useSimilarityWorkspaceStore();
const http = injectHTTPClient();
const NuxtLink = resolveComponent('NuxtLink');

onMounted(async () => {
    await Promise.all([store.ensureConfig(props.api, props.useCase), store.ensureLocalSite(http.site, props.useCase)]);
});
</script>
<template>
    <VCButton
        v-if="store.isEntryVisible(useCase, managingSite)"
        :as="NuxtLink"
        :to="`/${useCase.toLowerCase()}/similarity/${encodeURIComponent(patientId)}`"
        color="neutral"
        variant="soft"
        size="sm"
    >
        Ähnliche Patienten
    </VCButton>
</template>

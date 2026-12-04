<script setup lang="ts">
import { definePageMeta, useRoute } from '#imports';
import { DSimilarityWorkspace, PageMetaKey, useSimilarityWorkspaceStore } from '@dnpm-dip/vue';
import { onMounted, ref } from 'vue';
import { injectHTTPClient } from '../../core';
import { PermissionName } from '../../domains';
import RSimilarityPatientSummary from '../../components/core/similarity/RSimilarityPatientSummary.vue';
import RSimilarityOverview from '../../components/core/similarity/RSimilarityOverview.vue';

definePageMeta({
    [PageMetaKey.NAVIGATION_TOP_ID]: 'rd',
    [PageMetaKey.REQUIRED_LOGGED_IN]: true,
    [PageMetaKey.REQUIRED_PERMISSIONS]: [PermissionName.SIMILARITY_SEARCH],
});

const api = injectHTTPClient().similarity;
const route = useRoute();
const store = useSimilarityWorkspaceStore();
const available = ref<boolean | null>(null);

onMounted(async () => {
    await store.ensureConfig(api, 'RD');
    available.value = store.availability.RD !== 'no';
});
</script>
<template>
    <DSimilarityWorkspace
        v-if="available"
        :api="api"
        use-case="RD"
        :patient-id="String(route.params.patientId)"
    >
        <template #patient="{ summary, variant }">
            <RSimilarityPatientSummary
                :summary="summary"
                :variant="variant"
            />
        </template>
        <template #summary="{ row, variant }">
            <RSimilarityPatientSummary
                :summary="row.summary"
                :variant="variant"
            />
        </template>
        <template #overview="{ overview, counts, variant }">
            <RSimilarityOverview
                :overview="overview"
                :counts="counts"
                :variant="variant"
            />
        </template>
    </DSimilarityWorkspace>
    <main
        v-else
        role="status"
    >
        <h1>{{ available === false ? 'Funktion nicht verfügbar' : 'Ähnliche Patienten' }}</h1>
        <p v-if="available !== false">
            Wird geladen …
        </p>
    </main>
</template>

<script setup lang="ts">
import { DSimilarityWorkspace, PageMetaKey, useSimilarityWorkspaceStore } from '@dnpm-dip/vue';
import { onMounted, ref } from 'vue';
import { useRoute } from '#app';
import { definePageMeta } from '#imports';
import { injectHTTPClient } from '../../core/http-client';
import { PermissionName } from '../../domains';
import MSimilarityPatientSummary from '../../components/core/similarity/MSimilarityPatientSummary.vue';
import MSimilarityOverview from '../../components/core/similarity/MSimilarityOverview.vue';

definePageMeta({
    [PageMetaKey.NAVIGATION_TOP_ID]: 'mtb',
    [PageMetaKey.REQUIRED_LOGGED_IN]: true,
    [PageMetaKey.REQUIRED_PERMISSIONS]: [PermissionName.SIMILARITY_SEARCH],
});

const api = injectHTTPClient().similarity;
const store = useSimilarityWorkspaceStore();
const route = useRoute();
const available = ref<boolean | null>(null);

onMounted(async () => {
    await store.ensureConfig(api, 'MTB');
    available.value = store.availability.MTB !== 'no';
});
</script>
<template>
    <DSimilarityWorkspace
        v-if="available"
        :api="api"
        use-case="MTB"
        :patient-id="String(route.params.patientId)"
    >
        <template #patient="{ summary, variant }">
            <MSimilarityPatientSummary
                :summary="summary"
                :variant="variant"
            />
        </template>
        <template #summary="{ row, variant }">
            <MSimilarityPatientSummary
                :summary="row.summary"
                :variant="variant"
            />
        </template>
        <template #overview="{ overview, counts, variant }">
            <MSimilarityOverview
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

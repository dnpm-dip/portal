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
        <template #patient="{ summary }">
            <MSimilarityPatientSummary :summary="summary" />
        </template>
        <template #summary="{ row }">
            <MSimilarityPatientSummary :summary="row.summary" />
        </template>
        <template #overview="{ overview, counts }">
            <MSimilarityOverview
                :overview="overview"
                :counts="counts"
            />
        </template>
    </DSimilarityWorkspace>
    <div
        v-else
        role="status"
    >
        <h1 v-if="available === false">
            Funktion nicht verfügbar
        </h1>
        <p v-else>
            Wird geladen …
        </p>
    </div>
</template>

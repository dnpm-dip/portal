<script setup lang="ts">
import { VCAlert } from '@vuecs/elements';
import { VCButton } from '@vuecs/button';
import { DSimilarityWorkspace, PageMetaKey, useSimilarityWorkspaceStore } from '@dnpm-dip/vue';
import { computed, onMounted, ref } from 'vue';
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
const backLink = computed(() => typeof route.query?.from === 'string' && route.query?.from.startsWith('/mtb/query/') ? route.query?.from : '/mtb');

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
        subtitle="Molekulares Tumorboard"
        :back-link="backLink"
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
        <h1>Ähnliche Patienten</h1>
        <VCAlert
            v-if="available === false"
            role="presentation"
        >
            <p>Die Suche nach ähnlichen Patienten ist an diesem Standort nicht freigeschaltet.</p>
            <VCButton
                as="a"
                :href="backLink"
                color="neutral"
                variant="soft"
                size="sm"
            >
                ← Zum Patienten
            </VCButton>
        </VCAlert>
        <p v-if="available !== false">
            Ähnliche Patienten werden gesucht …
        </p>
    </main>
</template>

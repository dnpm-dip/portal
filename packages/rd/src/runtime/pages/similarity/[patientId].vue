<script setup lang="ts">
import { VCAlert } from '@vuecs/elements';
import { VCButton } from '@vuecs/button';
import { definePageMeta, useRoute } from '#imports';
import { DSimilarityWorkspace, PageMetaKey, useSimilarityWorkspaceStore } from '@dnpm-dip/vue';
import { computed, onMounted, ref } from 'vue';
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
const backLink = computed(() => typeof route.query?.from === 'string' && route.query?.from.startsWith('/rd/query/') ? route.query?.from : '/rd');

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
        subtitle="Seltene Erkrankungen"
        :back-link="backLink"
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

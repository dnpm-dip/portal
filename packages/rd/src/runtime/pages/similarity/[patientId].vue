<script setup lang="ts">
import { VCAlert } from '@vuecs/elements';
import { VCButton } from '@vuecs/button';
import { definePageMeta, useRoute } from '#imports';
import { DSimilarityWorkspace, PageMetaKey, useSimilarityWorkspaceStore } from '@dnpm-dip/vue';
import { 
    computed, 
    onMounted, 
    ref, 
    resolveComponent, 
} from 'vue';
import { injectHTTPClient } from '../../core';
import { PermissionName } from '../../domains';
import RSimilarityPatientSummary from '../../components/core/similarity/RSimilarityPatientSummary.vue';
import RSimilarityOverview from '../../components/core/similarity/RSimilarityOverview.vue';

definePageMeta({
    [PageMetaKey.NAVIGATION_TOP_ID]: 'rd',
    [PageMetaKey.NAVIGATION_SIDE_ID]: 'rd-search',
    [PageMetaKey.REQUIRED_LOGGED_IN]: true,
    [PageMetaKey.REQUIRED_PERMISSIONS]: [PermissionName.SIMILARITY_SEARCH],
});

const api = injectHTTPClient().similarity;
const route = useRoute();
const store = useSimilarityWorkspaceStore();
const available = ref<boolean | null>(null);
const NuxtLink = resolveComponent('NuxtLink');
const backLink = computed(() => {
    const from = route.query?.from;

    if (typeof from === 'string') {
        try {
            const url = new URL(from, window.location.origin);

            if (url.origin === window.location.origin && url.pathname.startsWith('/rd/query/')) {
                return url.pathname + url.search + url.hash;
            }
        } catch {
            return '/rd';
        }
    }

    return '/rd';
});
const backLabel = computed(() => {
    const path = backLink.value.split(/[?#]/)[0] ?? '';

    if (/^\/rd\/query\/[^/]+\/patients\/[^/]+$/.test(path)) {
        return 'Zum Patienten';
    }

    return /^\/rd\/query\/[^/]+\/patients$/.test(path) ? 'Zur Trefferliste' : 'Zur Suche';
});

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
        :back-label="backLabel"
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
    <main v-else>
        <h1>Ähnliche Patienten</h1>
        <VCAlert
            v-if="available === false"
            role="alert"
        >
            <p>Die Suche nach ähnlichen Patienten ist an diesem Standort nicht freigeschaltet.</p>
            <VCButton
                :as="NuxtLink"
                :to="backLink"
                color="neutral"
                variant="soft"
                size="sm"
            >
                ← {{ backLabel }}
            </VCButton>
        </VCAlert>
        <p
            v-if="available !== false"
            role="status"
        >
            Ähnliche Patienten werden gesucht …
        </p>
    </main>
</template>

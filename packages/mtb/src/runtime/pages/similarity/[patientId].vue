<script setup lang="ts">
import { VCAlert } from '@vuecs/elements';
import { VCButton } from '@vuecs/button';
import { DSimilarityWorkspace, PageMetaKey, useSimilarityWorkspaceStore } from '@dnpm-dip/vue';
import { 
    computed, 
    onMounted, 
    ref, 
    resolveComponent, 
} from 'vue';
import { useRoute } from '#app';
import { definePageMeta } from '#imports';
import { injectHTTPClient } from '../../core/http-client';
import { PermissionName } from '../../domains';
import MSimilarityPatientSummary from '../../components/core/similarity/MSimilarityPatientSummary.vue';
import MSimilarityOverview from '../../components/core/similarity/MSimilarityOverview.vue';

definePageMeta({
    [PageMetaKey.NAVIGATION_TOP_ID]: 'mtb',
    [PageMetaKey.NAVIGATION_SIDE_ID]: 'mtb-search',
    [PageMetaKey.REQUIRED_LOGGED_IN]: true,
    [PageMetaKey.REQUIRED_PERMISSIONS]: [PermissionName.SIMILARITY_SEARCH],
});

const api = injectHTTPClient().similarity;
const store = useSimilarityWorkspaceStore();
const route = useRoute();
const available = ref<boolean | null>(null);
const NuxtLink = resolveComponent('NuxtLink');
const backLink = computed(() => {
    const from = route.query?.from;

    if (typeof from === 'string') {
        try {
            const url = new URL(from, window.location.origin);

            if (url.origin === window.location.origin && url.pathname.startsWith('/mtb/query/')) {
                return url.pathname + url.search + url.hash;
            }
        } catch {
            return '/mtb';
        }
    }

    return '/mtb';
});
const backLabel = computed(() => {
    const path = backLink.value.split(/[?#]/)[0] ?? '';

    if (/^\/mtb\/query\/[^/]+\/patients\/[^/]+$/.test(path)) {
        return 'Zum Patienten';
    }

    return /^\/mtb\/query\/[^/]+\/patients$/.test(path) ? 'Zur Trefferliste' : 'Zur Suche';
});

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
        :back-label="backLabel"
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

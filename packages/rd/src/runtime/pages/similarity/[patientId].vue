<script setup lang="ts">
import { DSimilarityWorkspace, PageMetaKey } from '@dnpm-dip/vue';
import { definePageMeta, useRoute } from '#imports';
import { injectHTTPClient } from '../../core/http-client';
import { PermissionName } from '../../domains';
import RSimilarityPatientSummary from '../../components/core/similarity/RSimilarityPatientSummary.vue';
import RSimilarityOverview from '../../components/core/similarity/RSimilarityOverview.vue';

definePageMeta({
    [PageMetaKey.NAVIGATION_TOP_ID]: 'rd',
    [PageMetaKey.NAVIGATION_SIDE_ID]: 'rd-search',
    [PageMetaKey.REQUIRED_PERMISSIONS]: [PermissionName.SIMILARITY_SEARCH],
});

const api = injectHTTPClient().similarity;
const route = useRoute();
</script>
<template>
    <DSimilarityWorkspace
        :api="api"
        use-case="RD"
        :patient-id="String(route.params.patientId)"
        subtitle="Seltene Erkrankungen"
        :from="route.query?.from"
    >
        <template #summary="{ summary, variant }">
            <RSimilarityPatientSummary
                :summary="summary"
                :variant="variant"
            />
        </template>
        <template #overview="{ overview, variant }">
            <RSimilarityOverview
                :overview="overview"
                :variant="variant"
            />
        </template>
    </DSimilarityWorkspace>
</template>

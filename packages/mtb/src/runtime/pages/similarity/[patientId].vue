<script setup lang="ts">
import { DSimilarityWorkspace, PageMetaKey } from '@dnpm-dip/vue';
import { definePageMeta, useRoute } from '#imports';
import { injectHTTPClient } from '../../core/http-client';
import { PermissionName } from '../../domains';
import MSimilarityPatientSummary from '../../components/core/similarity/MSimilarityPatientSummary.vue';
import MSimilarityOverview from '../../components/core/similarity/MSimilarityOverview.vue';

definePageMeta({
    [PageMetaKey.NAVIGATION_TOP_ID]: 'mtb',
    [PageMetaKey.NAVIGATION_SIDE_ID]: 'mtb-search',
    [PageMetaKey.REQUIRED_PERMISSIONS]: [PermissionName.SIMILARITY_SEARCH],
});

const api = injectHTTPClient().similarity;
const route = useRoute();
</script>
<template>
    <DSimilarityWorkspace
        :api="api"
        use-case="MTB"
        :patient-id="String(route.params.patientId)"
        subtitle="Molekulares Tumorboard"
        :from="route.query?.from"
    >
        <template #summary="{ summary, variant }">
            <MSimilarityPatientSummary
                :summary="summary"
                :variant="variant"
            />
        </template>
        <template #overview="{ overview, variant }">
            <MSimilarityOverview
                :overview="overview"
                :variant="variant"
            />
        </template>
    </DSimilarityWorkspace>
</template>

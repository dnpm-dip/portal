<script lang="ts">
import {
    DPreparedQueryContainer,
    PageMetaKey,
    usePatientDirectoryStore,
    useToast,
} from '@dnpm-dip/vue';
import type { ClientError } from 'hapic';
import { onMounted, ref } from 'vue';
import { defineNuxtComponent, definePageMeta, navigateTo } from '#imports';
import { injectHTTPClient } from '../core/http-client';
import SearchForm from '../components/core/RSearchForm.vue';
import { PermissionName, type QuerySession } from '../domains';

export default defineNuxtComponent({
    components: {
        DPreparedQueryContainer,
        SearchForm,
    },
    setup() {
        definePageMeta({
            [PageMetaKey.NAVIGATION_TOP_ID]: 'rd',
            [PageMetaKey.NAVIGATION_SIDE_ID]: 'rd-search',
            [PageMetaKey.REQUIRED_PERMISSIONS]: [
                PermissionName.QUERY_SUBMIT,
            ],
        });

        const toast = useToast();

        const handleFailed = (e: ClientError) => {
            toast.showError(e);
        };

        const handleSubmitted = async (data: QuerySession) => {
            await navigateTo({ path: `/rd/query/${data.id}` });
        };

        const { query } = injectHTTPClient();
        const directoryStore = usePatientDirectoryStore();
        const stats = ref<{ patients: string, cohorts: string } | null>(null);

        // Size of the local data set: the cohort summary of the unfiltered local query.
        onMounted(async () => {
            try {
                const session = await directoryStore.ensureSession('rd');

                if (session) {
                    const data = await query.getCohorts(session.id);

                    stats.value = {
                        patients: data.patientCount.toLocaleString('de-DE'),
                        cohorts: data.cohortDistribution.elements.length.toLocaleString('de-DE'),
                    };
                }
            } catch {
                // ponytail: the counts are informational, so they stay hidden when the summary is unavailable
            }
        });

        return {
            handleFailed,
            handleSubmitted,
            stats,
        };
    },
});
</script>

<template>
    <div>
        <header class="mb-4 flex flex-wrap items-center gap-4">
            <span
                class="flex size-12 shrink-0 items-center justify-center rounded-xl
                       bg-gradient-to-br from-primary-500 to-primary-700 text-xl text-on-primary shadow-md"
            >
                <VCIcon name="fa6-solid:magnifying-glass" />
            </span>
            <div class="min-w-0">
                <h1 class="mb-0 text-2xl font-bold tracking-tight">
                    Suche
                </h1>
                <p class="mb-0 text-sm text-fg-muted">
                    Seltene Erkrankungen
                </p>
            </div>
            <p
                v-if="stats"
                class="mb-0 ms-auto text-sm text-fg-muted"
                data-testid="database-stats"
                title="Fälle und Kohorten/Studien im lokalen Datenbestand"
            >
                <VCIcon
                    name="fa6-solid:database"
                    class="me-1"
                />
                <strong class="text-fg">{{ stats.patients }}</strong> Fälle aus
                <strong class="text-fg">{{ stats.cohorts }}</strong> Kohorten/Studien
            </p>
        </header>

        <DPreparedQueryContainer
            use-case="rd"
            @submitted="handleSubmitted"
            @failed="handleFailed"
        >
            <template #default="props">
                <SearchForm
                    :criteria="props.criteria"
                    @save="props.setCriteria"
                    @failed="props.failed"
                    @created="props.queryCreated"
                    @updated="props.queryUpdated"
                />
            </template>
        </DPreparedQueryContainer>
    </div>
</template>

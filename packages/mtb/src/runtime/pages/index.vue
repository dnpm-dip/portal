<script lang="ts">
import {
    DPreparedQueryContainer,
    PageMetaKey,
    usePatientDirectoryStore,
    useToast,
} from '@dnpm-dip/vue';
import { VCAlert } from '@vuecs/elements';
import { VCIcon } from '@vuecs/icon';
import { countCohortGroups } from '@dnpm-dip/http-kit';
import type { ClientError } from 'hapic';
import { onMounted, ref } from 'vue';
import { defineNuxtComponent, definePageMeta, navigateTo } from '#imports';
import { injectHTTPClient } from '../core/http-client';
import SearchForm from '../components/core/search/MSearchForm.vue';
import { PermissionName, type QuerySession } from '../domains';

type DatabaseStats = {
    patients: string,
    cohorts: string,
    // Only with a gateway that sends cohort groups.
    groups?: string
};

export default defineNuxtComponent({
    components: {
        DPreparedQueryContainer,
        SearchForm,
        VCAlert,
        VCIcon,
    },
    setup() {
        definePageMeta({
            [PageMetaKey.NAVIGATION_TOP_ID]: 'mtb',
            [PageMetaKey.NAVIGATION_SIDE_ID]: 'mtb-search',
            [PageMetaKey.REQUIRED_PERMISSIONS]: [
                PermissionName.QUERY_SUBMIT,
            ],
        });

        const { showError } = useToast();

        const handleFailed = (e: ClientError) => {
            showError(e);
        };

        const handleSubmitted = async (data : QuerySession) => {
            await navigateTo({ path: `/mtb/query/${data.id}/summary` });
        };

        const { query } = injectHTTPClient();
        const directoryStore = usePatientDirectoryStore();
        const stats = ref<DatabaseStats | null>(null);

        // Size of the local data set: the cohort summary of the unfiltered local query.
        onMounted(async () => {
            try {
                const session = await directoryStore.ensureSession('mtb');

                if (session) {
                    const data = await query.getCohorts(session.id);
                    const groups = countCohortGroups(data);

                    stats.value = {
                        patients: data.patientCount.toLocaleString('de-DE'),
                        cohorts: data.cohortDistribution.elements.length.toLocaleString('de-DE'),
                        ...(groups === undefined ? {} : { groups: groups.toLocaleString('de-DE') }),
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
                    Molekulares Tumorboard
                </p>
            </div>
            <p
                v-if="stats"
                class="mb-0 ms-auto text-sm text-fg-muted"
                data-testid="database-stats"
                :title="stats.groups ?
                    'Fälle, Sammlungen und Kohorten/Studien im lokalen Datenbestand' :
                    'Fälle und Kohorten/Studien im lokalen Datenbestand'"
            >
                <VCIcon
                    name="fa6-solid:database"
                    class="me-1"
                />
                <strong class="text-fg">{{ stats.patients }}</strong> Fälle aus
                <template v-if="stats.groups">
                    <strong class="text-fg">{{ stats.groups }}</strong> Sammlungen mit
                </template>
                <strong class="text-fg">{{ stats.cohorts }}</strong> Kohorten/Studien
            </p>
        </header>

        <VCAlert
            color="info"
            variant="soft"
            size="sm"
            class="mb-3"
        >
            Für eine föderierte Abfrage muss mindestens ein Suchparameter gewählt werden;
            eine lokale Abfrage ohne Suchparameter umfasst alle Patienten des eigenen Standorts.
            Die Abfrage kann nachfolgend angepasst werden.
        </VCAlert>

        <VCAlert
            color="info"
            variant="soft"
            size="sm"
            class="mb-3"
        >
            Aufgrund von Code-Änderungen zwischen den ATC-Katalogversionen werden Wirkstoffe z.T. mehrfach angezeigt.
        </VCAlert>

        <DPreparedQueryContainer
            use-case="mtb"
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

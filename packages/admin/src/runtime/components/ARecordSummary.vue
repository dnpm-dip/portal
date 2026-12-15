<script lang="ts">
import type { RecordSummaryContext, RecordViewSummary } from '@authup/client-web-components';
import { injectHTTPClient, useEntityNameTranslator, usePermissionCheck } from '@authup/client-web-kit';
import { VCStatCard } from '@vuecs/elements';
import { VCLink } from '@vuecs/link';
import { VCTimeago } from '@vuecs/timeago';
import {
    computed,
    defineComponent,
    onMounted,
    ref,
    watch,
} from 'vue';
import type { PropType } from 'vue';

type SummaryLoader = (
    client: ReturnType<typeof injectHTTPClient>,
    id: string,
    context: RecordSummaryContext,
) => Promise<RecordViewSummary>;

export default defineComponent({
    components: { VCStatCard, VCTimeago },
    props: {
        label: {
            type: String,
            required: true,
        },
        entityId: {
            type: String,
            required: true,
        },
        load: {
            type: Function as PropType<SummaryLoader>,
            required: true,
        },
        permissions: {
            type: Array as PropType<string[]>,
            required: true,
        },
        to: { type: String },
    },
    setup(props) {
        const client = injectHTTPClient();
        const translateEntityName = useEntityNameTranslator();
        const allowed = usePermissionCheck({ name: props.permissions });

        const summary = ref<RecordViewSummary>();

        let revision = 0;

        const read = async () => {
            const current = ++revision;

            if (!allowed.value) {
                return;
            }

            try {
                const next = await props.load(client, props.entityId, { translateEntityName });

                if (current === revision) {
                    summary.value = next;
                }
            } catch {
                // the card keeps its placeholder: a 0 would be a claim
            }
        };

        onMounted(() => {
            watch(allowed, read, { immediate: true });
        });

        const subtitle = computed(() => {
            if (!summary.value) {
                return undefined;
            }

            return summary.value.latest?.label ||
                summary.value.items.map((item) => item.label).join(', ') ||
                undefined;
        });

        return {
            allowed,
            read,
            subtitle,
            summary,
            VCLink,
        };
    },
});
</script>
<template>
    <VCStatCard
        v-if="allowed"
        :as="to ? VCLink : 'div'"
        :to="to"
        class="h-full min-w-0"
        :label="label"
        :value="summary?.total"
        :subtitle="subtitle"
    >
        <template #timestamp>
            <VCTimeago
                v-if="summary?.latest"
                :datetime="summary.latest.at"
            />
        </template>
    </VCStatCard>
</template>

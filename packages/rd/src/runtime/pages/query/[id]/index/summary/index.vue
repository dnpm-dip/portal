<!--
  - Copyright (c) 2024.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script lang="ts">
import {
    type PropType, 
    defineComponent,
} from 'vue';
import type { QuerySession } from '../../../../../domains';
import RQuerySummaryCohorts from '../../../../../components/core/RQuerySummaryCohorts.vue';
import RQuerySummaryDemographics from '../../../../../components/core/RQuerySummaryDemographics.vue';

export default defineComponent({
    components: { RQuerySummaryCohorts, RQuerySummaryDemographics },
    props: {
        entity: {
            type: Object as PropType<QuerySession>,
            required: true,
        },
    },
});
</script>
<template>
    <div>
        <RQuerySummaryDemographics :query-id="entity.id" />
        <RQuerySummaryCohorts :query-id="entity.id" />
    </div>
</template>

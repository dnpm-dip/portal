<script lang="ts">

import { AJunctionAssignments, ROLE_PERMISSION_JUNCTION } from '@authup/client-web-components';
import type { Role } from '@authup/core-kit';
import type { PropType } from 'vue';
import { defineNuxtComponent } from '#app';

export default defineNuxtComponent({
    components: { AJunctionAssignments },
    props: {
        entity: {
            type: Object as PropType<Role>,
            required: true,
        },
    },
    setup() {
        return { definition: ROLE_PERMISSION_JUNCTION };
    },
});
</script>
<template>
    <AJunctionAssignments
        :entity="entity"
        :definition="definition"
    />
</template>

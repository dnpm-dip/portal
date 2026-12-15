<script lang="ts">

import { AJunctionAssignments, USER_PERMISSION_JUNCTION } from '@authup/client-web-components';
import type { User } from '@authup/core-kit';
import type { PropType } from 'vue';
import { defineNuxtComponent } from '#app';

export default defineNuxtComponent({
    components: { AJunctionAssignments },
    props: {
        entity: {
            type: Object as PropType<User>,
            required: true,
        },
    },
    setup() {
        return { definition: USER_PERMISSION_JUNCTION };
    },
});
</script>
<template>
    <AJunctionAssignments
        :entity="entity"
        :definition="definition"
        check-subject="user"
    />
</template>

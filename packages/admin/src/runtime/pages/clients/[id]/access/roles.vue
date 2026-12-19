<script lang="ts">

import { AJunctionAssignments, CLIENT_ROLE_JUNCTION } from '@authup/client-web-components';
import type { JunctionDefinition } from '@authup/client-web-components';
import type { Client } from '@authup/core-kit';
import type { PropType } from 'vue';
import { defineNuxtComponent } from '#app';

export default defineNuxtComponent({
    components: { AJunctionAssignments },
    props: {
        entity: {
            type: Object as PropType<Client>,
            required: true,
        },
    },
    setup(props) {
        // `targetFilters` is typed for single values, but is handed to rapiq
        // as is, which takes a list: roles of the client's realm and global ones.
        const definition: JunctionDefinition = {
            ...CLIENT_ROLE_JUNCTION,
            targetFilters: { realmId: [props.entity.realmId, null] } as unknown as JunctionDefinition['targetFilters'],
        };

        return { definition };
    },
});
</script>
<template>
    <AJunctionAssignments
        :entity="entity"
        :definition="definition"
    />
</template>

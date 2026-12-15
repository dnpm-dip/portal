<script lang="ts">
import { AEventsView, isEventSubjectActing } from '@authup/client-web-components';
import type { EventDataViewField } from '@authup/client-web-components';
import type { EntityType } from '@authup/core-kit';
import { defineComponent } from 'vue';
import type { PropType } from 'vue';

export default defineComponent({
    components: { AEventsView },
    props: {
        entityId: {
            type: String,
            required: true,
        },
        entityType: {
            type: String as PropType<`${EntityType}`>,
            required: true,
        },
    },
    setup(props) {
        // Only a record that acts (a user, a client) has events of its own
        // besides the ones about it.
        const fields : EventDataViewField[] = isEventSubjectActing(props.entityType) ?
            ['date', 'involvement', 'event', 'actor', 'performer', 'ref'] :
            ['date', 'event', 'actor', 'performer'];

        return { fields };
    },
});
</script>
<template>
    <AEventsView
        :subject="{ type: entityType, id: entityId }"
        :fields="fields"
    />
</template>

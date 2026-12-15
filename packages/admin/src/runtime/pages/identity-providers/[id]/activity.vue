<script lang="ts">
import type { IdentityProvider } from '@authup/core-kit';
import { EntityType, PermissionName } from '@authup/core-kit';
import { PageMetaKey } from '@dnpm-dip/vue';
import type { PropType } from 'vue';
import { defineNuxtComponent, definePageMeta } from '#imports';
import ARecordActivity from '../../../components/ARecordActivity.vue';

export default defineNuxtComponent({
    components: { ARecordActivity },
    props: {
        entity: {
            type: Object as PropType<IdentityProvider>,
            required: true,
        },
    },
    setup() {
        definePageMeta({
            [PageMetaKey.REQUIRED_LOGGED_IN]: true,
            [PageMetaKey.REQUIRED_PERMISSIONS]: [
                PermissionName.EVENT_READ,
            ],
        });

        return { entityType: EntityType.IDENTITY_PROVIDER };
    },
});
</script>
<template>
    <ARecordActivity
        :entity-id="entity.id"
        :entity-type="entityType"
    />
</template>

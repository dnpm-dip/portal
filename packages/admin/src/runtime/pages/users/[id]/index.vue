<script lang="ts">

import { AUserForm, AUserPasswordForm } from '@authup/client-web-components';
import type { User } from '@authup/core-kit';
import { PageMetaKey } from '@dnpm-dip/vue';
import type { PropType } from 'vue';
import {
    defineNuxtComponent, 
    definePageMeta,
} from '#imports';

export default defineNuxtComponent({
    components: {
        AUserForm,
        AUserPasswordForm,
    },
    props: {
        entity: {
            type: Object as PropType<User>,
            required: true,
        },
    },
    emits: ['updated', 'failed'],
    async setup(_props, { emit }) {
        definePageMeta({ [PageMetaKey.REQUIRED_LOGGED_IN]: true });

        const handleUpdated = (e: User) => {
            emit('updated', e);
        };

        const handleFailed = (e: Error) => {
            emit('failed', e);
        };

        return {
            handleUpdated,
            handleFailed,
        };
    },
});
</script>
<template>
    <div class="flex flex-wrap -mx-2">
        <div class="w-7/12 px-2">
            <h6 class="title">
                General
            </h6>

            <AUserForm
                :entity="entity"
                :realm-id="entity.realmId"
                @updated="handleUpdated"
                @failed="handleFailed"
            />
        </div>
        <div class="w-5/12 px-2">
            <h6 class="title">
                Password
            </h6>

            <AUserPasswordForm
                :id="entity.id"
                @updated="handleUpdated"
                @failed="handleFailed"
            />
        </div>
    </div>
</template>

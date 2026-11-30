import { install } from '@dnpm-dip/vue';
import { defineNuxtPlugin, useRuntimeConfig } from '#app';

const API_REQUEST_TIMEOUT = 30_000;

export default defineNuxtPlugin({
    name: 'dnpm:kit',
    dependsOn: ['authup'],
    async setup(ctx) {
        const runtimeConfig = useRuntimeConfig();

        let baseURL : string | undefined;

        if (import.meta.server) {
            baseURL = runtimeConfig.apiUrl;
        }

        if (!baseURL) {
            baseURL = runtimeConfig.public.apiUrl;
        }

        install(ctx.vueApp, { baseURL, timeout: API_REQUEST_TIMEOUT });
    },
});

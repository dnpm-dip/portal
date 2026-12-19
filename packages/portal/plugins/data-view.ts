import { provideDataViewStore } from '@authup/client-web-components';
import { createRouteFilterStore } from '@vuecs/filters/router';
import { defineNuxtPlugin, useRouter } from '#app';

export default defineNuxtPlugin({
    name: 'dnpm:data-view',
    setup(nuxt) {
        provideDataViewStore(createRouteFilterStore(useRouter()), nuxt.vueApp);
    },
});

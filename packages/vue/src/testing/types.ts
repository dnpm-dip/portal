import type { App } from 'vue';
import type { FakeClient } from '@dnpm-dip/http-kit/testing';

export type MountOptions = {
    /**
     * Runs against the app BEFORE mount, so whatever it provides is visible
     * to the component's setup(). Feature modules use it to provide their own
     * client on top of the base one — providing after mount would be too late.
     */
    onApp?: (app: App, client: FakeClient) => void
};

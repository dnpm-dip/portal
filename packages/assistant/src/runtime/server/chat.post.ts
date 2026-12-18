import { createError, defineEventHandler } from 'h3';
import { useRuntimeConfig } from 'nitropack/runtime';
import { resolveAssistantConfig } from './config';

// WP2 replaces this placeholder with the agent loop and the event stream.
export default defineEventHandler((event) => {
    const config = resolveAssistantConfig(useRuntimeConfig(event));

    if (!config.enabled) {
        throw createError({ statusCode: 404, statusMessage: 'Not Found' });
    }

    throw createError({ statusCode: 501, statusMessage: 'Not Implemented' });
});

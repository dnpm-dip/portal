import { defineConfig } from 'vitest/config';

export default defineConfig({
    test: {
        include: ['test/unit/**/*.spec.ts'],
        injectCjsGlobals: false,
        typecheck: { enabled: true, include: ['test/unit/**/*.test-d.ts'] },
    },
});

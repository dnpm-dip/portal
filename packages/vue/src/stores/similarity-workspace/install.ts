import { defineStore } from 'pinia';
import type { App } from 'vue';
import { injectSimilarityRegistry } from '../../components/similarity/registry';
import { createSimilarityWorkspaceStore } from './module';
import { hasSimilarityWorkspaceStore, provideSimilarityWorkspaceStore } from './singleton';

export function installSimilarityWorkspaceStore(app: App) {
    if (hasSimilarityWorkspaceStore(app)) {
        return;
    }

    const registry = injectSimilarityRegistry(app);

    provideSimilarityWorkspaceStore(defineStore('similarityWorkspace', () => createSimilarityWorkspaceStore({ registry })), app);
}

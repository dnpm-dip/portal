import type {
    Store as BaseStore,
    StoreDefinition as BaseStoreDefinition,
    _ExtractActionsFromSetupStore,
    _ExtractGettersFromSetupStore,
    _ExtractStateFromSetupStore,
} from 'pinia';

import type { createSimilarityWorkspaceStore } from './module';

type StoreData = ReturnType<typeof createSimilarityWorkspaceStore>;
export type SimilarityWorkspaceStore = BaseStore<
    string,
    _ExtractStateFromSetupStore<StoreData>,
    _ExtractGettersFromSetupStore<StoreData>,
    _ExtractActionsFromSetupStore<StoreData>
>;

export type SimilarityWorkspaceStoreDefinition = BaseStoreDefinition<
    string,
    _ExtractStateFromSetupStore<StoreData>,
    _ExtractGettersFromSetupStore<StoreData>,
    _ExtractActionsFromSetupStore<StoreData>
>;

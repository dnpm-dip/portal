/** Structural subsets of the transport contract; kit has no HTTP dependency. */
export type KitParameter = {
    id: string,
    kind: string,
    visibility: string,
    modality: string | null,
    default: unknown
};
export type KitDescriptor = {
    id: string,
    modalities: { id: string }[],
    parameters: KitParameter[],
    presets: {
        id: string,
        sortMode: 'LABEL' | 'SCORE',
        values: Record<string, unknown>
    }[],
    labels: { id: string, rank: number }[],
    defaultMinLabel: string,
    aggregation: {
        kind: string,
        stepWeights: number[] | null,
        poolListSize: number | null,
        localRerankBlockedBy: string[]
    }
};
export type KitProfile = {
    metric: string,
    preset: string,
    parameters: Record<string, unknown>,
    featureStates: Record<string, string>,
    minLabel: string,
    limit: number
};
export type KitModalityScore = {
    modality: string,
    s: number | null,
    g: number | null,
    assessable: boolean,
    step: number | null,
    w: number | null,
    contribution: number | null
};
export type KitRow = {
    patientId: string,
    rank: number,
    label: string,
    S: number,
    C: number | null,
    modalities: KitModalityScore[]
};
export type KitPool<T extends KitRow = KitRow> = {
    entries: T[],
    outsideByLabel: Record<string, number>,
    aggregation: Record<string, unknown> | null
};
export type KitResult = { pool: KitPool | null };
export type KitProfileOverrides = Partial<Omit<KitProfile, 'metric' | 'preset'>>;
export type KitRequestInput = {
    contract?: string,
    useCase: 'MTB' | 'RD',
    indexPatientId: string,
    descriptor: KitDescriptor,
    profile: KitProfile,
    filters?: KitParameter[],
    queryFeatures: readonly { id: string }[],
    afterPresetChange?: boolean
};

export type KitExplanationRequest = {
    contract: string,
    useCase: 'MTB' | 'RD',
    indexPatientId: string,
    metric: string,
    preset: string,
    parameters: Record<string, unknown>,
    featureStates?: Record<string, 'MUST' | 'IGNORE'>,
    minLabel: string,
    limit: number,
    rerank: Record<string, unknown>,
    patientId: string
};

// The public interface name is fixed by Pluggable-Metrics section 5.
// eslint-disable-next-line @typescript-eslint/naming-convention
export interface Aggregator {
    kind: string;
    aggregate(row: KitRow, profile: KitProfile, descriptor: KitDescriptor): {
        S: number | null,
        C: number | null,
        /** Contributions follow descriptor.modalities order. */
        perModality: { w: number | null, contribution: number | null }[]
    };
    needsRequery(prev: KitProfile, next: KitProfile, result: KitResult, descriptor: KitDescriptor): boolean;
    bound?(pool: KitPool, profile: KitProfile, descriptor: KitDescriptor): number;
}
// eslint-disable-next-line @typescript-eslint/naming-convention
export interface AggregatorRegistry {
    register(aggregator: Aggregator): void;
    get(kind: string): Aggregator;
}


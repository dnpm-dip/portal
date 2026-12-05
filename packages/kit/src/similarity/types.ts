/** Structural subsets of the transport contract; kit has no HTTP dependency. */
export type SimilarityParameter = {
    id : string,
    kind : string,
    visibility : string,
    modality : string | null,
    default : unknown
};

export type SimilarityDescriptor = {
    id : string,
    modalities : { id : string }[],
    parameters : SimilarityParameter[],
    presets : {
        id : string,
        sortMode : 'LABEL' | 'SCORE',
        values : Record<string, unknown>
    }[],
    labels : { id : string, rank : number }[],
    defaultMinLabel : string,
    aggregation : {
        kind : string,
        stepWeights : number[] | null,
        poolListSize : number | null,
        localRerankBlockedBy : string[]
    }
};

export type SimilarityProfile = {
    metric : string,
    preset : string,
    parameters : Record<string, unknown>,
    featureStates : Record<string, string>,
    minLabel : string,
    limit : number
};

export type SimilarityModalityScore = {
    modality : string,
    s : number | null,
    g : number | null,
    assessable : boolean,
    step : number | null,
    w : number | null,
    contribution : number | null
};

export type SimilarityRow = {
    patientId : string,
    rank : number,
    label : string,
    S : number,
    C : number | null,
    modalities : SimilarityModalityScore[]
};

export type SimilarityPool<T extends SimilarityRow = SimilarityRow> = {
    entries : T[],
    outsideByLabel : Record<string, number>,
    aggregation : Record<string, unknown> | null
};

export type SimilarityResult = { pool : SimilarityPool | null };

export type SimilarityProfileOverrides = Partial<Omit<SimilarityProfile, 'metric' | 'preset'>>;

export type SimilarityRequestInput = {
    contract? : string,
    useCase : 'MTB' | 'RD',
    indexPatientId : string,
    descriptor : SimilarityDescriptor,
    profile : SimilarityProfile,
    filters? : SimilarityParameter[],
    queryFeatures : readonly { id : string }[],
    afterPresetChange? : boolean
};

export type SimilarityExplanationRequest = {
    contract : string,
    useCase : 'MTB' | 'RD',
    indexPatientId : string,
    metric : string,
    preset : string,
    parameters : Record<string, unknown>,
    featureStates? : Record<string, 'MUST' | 'IGNORE'>,
    minLabel : string,
    limit : number,
    rerank : Record<string, unknown>,
    patientId : string
};

export interface IAggregator {
    kind : string;
    aggregate(row: SimilarityRow, profile: SimilarityProfile, descriptor: SimilarityDescriptor) : {
        S : number | null,
        C : number | null,
        /** Contributions follow descriptor.modalities order. */
        perModality : { w : number | null, contribution : number | null }[]
    };
    needsRequery(prev: SimilarityProfile, next: SimilarityProfile, result: SimilarityResult, descriptor: SimilarityDescriptor) : boolean;
    bound?(pool: SimilarityPool, profile: SimilarityProfile, descriptor: SimilarityDescriptor) : number;
}

export interface IAggregatorRegistry {
    register(aggregator: IAggregator) : void;
    get(kind: string) : IAggregator;
}

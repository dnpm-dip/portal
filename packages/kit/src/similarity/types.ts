/** Structural contracts: this package intentionally has no HTTP dependency. */
export type WeightStep = 0 | 1 | 2 | 3;
export type MatchLabel = 'NONE' | 'LOW' | 'MEDIUM' | 'HIGH';
export type SortMode = 'LABEL' | 'SCORE';
export type Modality = 'entity' | 'molecular' | 'biomarker' | 'therapy' | 'clinical' | 'diagnosis' | 'phenotype' | 'genotype';
export type WeightProfile = {
    useCase: 'MTB' | 'RD',
    weights: Partial<Record<Modality, WeightStep>>,
    minLabel?: 'LOW' | 'NONE',
    limit?: number,
    allModalitiesMustMatch?: boolean,
    preset?: string,
    sortMode?: SortMode
};
export type ModalityScore = {
    s: number | null,
    g: number | null,
    assessable: boolean
};
export type RankRow = {
    patientId: string,
    label: MatchLabel,
    S: number,
    C: number,
    rank: number,
    modalities: Partial<Record<Modality, ModalityScore>>
};
export type RankPool<T extends RankRow = RankRow> = {
    entries: T[],
    tau: Partial<Record<Modality, number>>,
    tieOverflow: Partial<Record<Modality, number>>,
    outsideCounts: Record<MatchLabel, number>
};
export const modalityOrder: Record<WeightProfile['useCase'], readonly Modality[]> = {
    MTB: ['entity', 'molecular', 'biomarker', 'therapy', 'clinical'],
    RD: ['diagnosis', 'phenotype', 'genotype', 'clinical'],
};
export const labelOrder: Record<MatchLabel, number> = {
    NONE: 0,
    LOW: 1,
    MEDIUM: 2,
    HIGH: 3,
};

export type ProfileOverrides<T> = {
    [K in keyof T]?: T[K] extends readonly unknown[] ? T[K] : T[K] extends object ? Partial<T[K]> : T[K]
};


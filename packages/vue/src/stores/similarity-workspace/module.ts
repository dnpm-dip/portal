import type {
    EffectiveProfile,
    FeatureState,
    ISimilarityAPI,
    ISiteAPI,
    IndexPatientView,
    SearchResult,
    SimilarityConfig,
    UseCase,
} from '@dnpm-dip/http-kit';
import {
    parseIndexPatientView,
    parseSearchRequest,
    parseSearchResult,
    parseSimilarityConfig,
} from '@dnpm-dip/http-kit';
import {
    buildSearchRequest,
    effectiveProfile,
    rerank,
    similarityJsonEqual,
} from '@dnpm-dip/kit';
import { computed, ref, shallowRef } from 'vue';
import type { SimilarityRegistry } from '../../components/similarity/types';

function statusCode(error: unknown): number | undefined {
    const e = error as {
        status?: number,
        statusCode?: number,
        response?: { status?: number }
    };

    return e?.response?.status ?? e?.statusCode ?? e?.status;
}

export function createSimilarityWorkspaceStore(options: { registry: SimilarityRegistry }) {
    const config = shallowRef<SimilarityConfig | null>(null);
    const view = shallowRef<IndexPatientView | null>(null);
    const profile = ref<EffectiveProfile | null>(null);
    const applied = shallowRef<EffectiveProfile | null>(null);
    const result = shallowRef<SearchResult | null>(null);
    const status = ref<'idle' | 'loading' | 'current' | 'draft' | 'preview' | 'requerying' | 'error'>('idle');
    const requeryReason = ref('');
    const message = ref('');
    const minLabel = computed(() => profile.value?.minLabel ?? '');
    const limit = computed(() => profile.value?.limit ?? 0);
    const descriptor = computed(() => config.value?.metrics.find((m) => m.id === profile.value?.metric) ?? null);
    const availability = ref<Record<string, 'yes' | 'no'>>({});
    const configs = new Map<UseCase, SimilarityConfig | null>();
    const probes = new Map<UseCase, Promise<SimilarityConfig | null>>();
    const sites = ref<Record<string, string>>({});
    const siteProbes = new Map<UseCase, Promise<void>>();
    const selected = new Map<UseCase, string>();
    let api: ISimilarityAPI | undefined;
    let useCase: UseCase;
    let patientId = '';
    let generation = 0;
    let session = 0;

    async function ensureConfig(client: ISimilarityAPI, uc: UseCase): Promise<SimilarityConfig | null> {
        if (configs.has(uc)) {
            return configs.get(uc)!;
        }

        if (probes.has(uc)) {
            return probes.get(uc)!;
        }

        const epoch = session;
        const probe = (async () => {
            try {
                const body = await client.getConfig();
                let parsed: SimilarityConfig;

                try {
                    parsed = parseSimilarityConfig(body);

                    if (parsed.contract !== 'v0.2') {
                        throw new Error('Incompatible contract');
                    }
                } catch {
                    if (epoch === session) {
                        configs.set(uc, null); availability.value[uc] = 'no';
                    }

                    return null;
                }

                if (epoch === session) {
                    configs.set(uc, parsed); availability.value[uc] = 'yes';
                }

                return parsed;
            } catch (error) {
                if (epoch === session && [403, 404].includes(statusCode(error) ?? 0)) {
                    configs.set(uc, null); availability.value[uc] = 'no';
                }

                return null;
            } finally {
                if (epoch === session) {
                    probes.delete(uc);
                }
            }
        })();

        probes.set(uc, probe);

        return probe;
    }
    async function ensureLocalSite(client: ISiteAPI, uc: UseCase) {
        if (sites.value[uc]) {
            return undefined;
        }

        if (siteProbes.has(uc)) {
            return siteProbes.get(uc);
        }

        const epoch = session;
        const probe = client.getItems(uc.toLowerCase()).then((response) => {
            if (epoch === session) {
                sites.value[uc] = response.local.code;
            }
        }).catch(() => undefined).finally(() => {
            if (epoch === session) {
                siteProbes.delete(uc);
            }
        });

        siteProbes.set(uc, probe);

        return probe;
    }
    function isEntryVisible(uc: UseCase, managingSite?: string | { code: string } | null) {
        const site = typeof managingSite === 'string' ? managingSite : managingSite?.code;

        return availability.value[uc] === 'yes' && (!site || site === sites.value[uc]);
    }
    async function retry<T>(operation: () => Promise<T>, token: number): Promise<T> {
        for (let attempt = 0; ; attempt++) {
            try {
                return await operation();
            } catch (error) {
                if (statusCode(error) !== 503 || attempt >= 5 || token !== generation) {
                    throw error;
                }

                await new Promise((resolve) => {
                    setTimeout(resolve, 1000);
                });

                if (token !== generation) {
                    throw error;
                }
            }
        }
    }
    function constraints() {
        if (!descriptor.value || !config.value || !profile.value) {
            return [];
        }

        return [...descriptor.value.constraints, ...config.value.filterConstraints]
            .filter((c) => c.kind === 'AT_LEAST_ONE_TRUE' && c.parameters.every((id) => !(profile.value!.parameters[id] === true)))
            .map((c) => c.text);
    }
    async function search(afterPresetChange = false, token = ++generation) {
        if (!api || !descriptor.value || !profile.value || !view.value || !config.value) {
            return;
        }

        const errors = constraints();

        if (errors.length) {
            message.value = errors.join(' '); status.value = 'draft';

            return;
        }

        message.value = '';

        const request = buildSearchRequest({
            useCase,
            indexPatientId: patientId,
            descriptor: descriptor.value,
            profile: profile.value,
            filters: config.value.filters,
            queryFeatures: view.value.queryFeatures,
            afterPresetChange,
        });
        const client = api;

        status.value = result.value ? 'requerying' : 'loading';

        try {
            const response = await retry(() => client.search(parseSearchRequest(request)), token);

            if (token !== generation) {
                return;
            }

            const parsed = parseSearchResult(response);

            if (parsed.contract !== 'v0.2') {
                throw new Error('Inkompatibler Vertrag');
            }

            result.value = parsed;
            applied.value = parsed.request;
            profile.value = structuredClone(parsed.request);
            status.value = 'current'; requeryReason.value = 'neu berechnet';
        } catch (error) {
            if (token === generation) {
                status.value = 'error'; message.value = Error.isError(error) ? error.message : 'Suche fehlgeschlagen';
            }
        }
    }
    async function loadMetric(id: string, token: number, retainedLimit?: number) {
        if (!api || !config.value) {
            return;
        }

        status.value = 'loading'; result.value = null; applied.value = null;

        try {
            const client = api;
            const response = await retry(() => client.getIndexPatient(patientId, id), token);

            if (token !== generation) {
                return;
            }

            const parsed = parseIndexPatientView(response);

            if (parsed.contract !== 'v0.2') {
                throw new Error('Inkompatibler Vertrag');
            }

            view.value = parsed;

            const d = config.value.metrics.find((m) => m.id === id)!;

            profile.value = {
                ...parsed.request,
                preset: parsed.defaultPreset,
                limit: retainedLimit ?? config.value.limits.defaultLimit,
            };

            if (profile.value.metric !== d.id) {
                throw new Error('Unpassende Metrik');
            }

            selected.set(useCase, id);
            await search(true, token);
        } catch (error) {
            if (token === generation) {
                status.value = 'error'; message.value = Error.isError(error) ? error.message : 'Laden fehlgeschlagen';
            }
        }
    }
    async function load(client: ISimilarityAPI, uc: UseCase, id: string) {
        const token = ++generation;

        api = client; useCase = uc; patientId = id;
        status.value = 'loading'; view.value = null; profile.value = null; result.value = null; message.value = '';

        const cfg = await ensureConfig(client, uc);

        if (token !== generation) {
            return;
        }

        config.value = cfg;

        if (!cfg) {
            status.value = 'error'; message.value = 'Funktion nicht verfügbar';

            return;
        }

        const metric = selected.get(uc);

        const offered = cfg.metrics.some((m) => m.id === metric);

        await loadMetric(offered ? metric! : cfg.defaultMetric, token);
    }
    async function setMetric(id: string) {
        const exists = config.value?.metrics.some((m) => m.id === id);

        if (!exists) {
            return;
        }

        await loadMetric(id, ++generation, profile.value?.limit);
    }
    async function setPreset(id: string) {
        const exists = descriptor.value?.presets.some((p) => p.id === id);

        if (!exists || !descriptor.value || !view.value || !profile.value || !config.value) {
            return;
        }

        profile.value = effectiveProfile(
            descriptor.value,
            id,
            { limit: profile.value.limit, minLabel: profile.value.minLabel },
            view.value.presetFeatureStates,
            config.value.filters,
        ) as EffectiveProfile;
        await search(true);
    }
    async function setParameter(id: string, value: unknown) {
        const spec = [...(descriptor.value?.parameters ?? []), ...(config.value?.filters ?? [])].find((p) => p.id === id);

        if (!spec || spec.visibility === 'HIDDEN' || !profile.value || !descriptor.value) {
            return;
        }

        profile.value.parameters[id] = value;

        const token = ++generation;
        const errors = constraints();

        if (errors.length) {
            status.value = 'draft'; message.value = errors.join(' ');

            return;
        }

        const nonWeightParameters = [...descriptor.value.parameters, ...(config.value?.filters ?? [])].filter((p) => p.kind !== 'WEIGHT_STEP');
        const onlyWeightsChanged = applied.value && profile.value.metric === applied.value.metric &&
            profile.value.preset === applied.value.preset && profile.value.minLabel === applied.value.minLabel &&
            profile.value.limit === applied.value.limit && similarityJsonEqual(profile.value.featureStates, applied.value.featureStates) &&
            nonWeightParameters.every((p) => similarityJsonEqual(profile.value!.parameters[p.id], applied.value!.parameters[p.id]));

        if (spec.kind === 'WEIGHT_STEP' && onlyWeightsChanged && applied.value && result.value) {
            const aggregator = options.registry.aggregators.get(descriptor.value.aggregation.kind);
            let needsRequery = true;

            try {
                needsRequery = aggregator.needsRequery(applied.value, profile.value, result.value, descriptor.value);
            } catch (error) {
                if (!(error instanceof RangeError)) {
                    throw error;
                }
            }

            if (!needsRequery && result.value.pool) {
                result.value = { ...result.value, results: rerank(result.value.pool, profile.value, descriptor.value, aggregator) };
                status.value = 'current'; message.value = ''; requeryReason.value = 'lokal neu sortiert';

                return;
            }
        }

        await search(false, token);
    }
    async function setFeatureState(id: string, state: FeatureState) {
        const settable = view.value?.queryFeatures.some((f) => f.id === id && f.settable);

        if (!profile.value || !descriptor.value || !settable) {
            return;
        }

        if (state !== 'ON' && !descriptor.value.featureStates.states.includes(state)) {
            return;
        }

        const next = { ...profile.value.featureStates };

        if (state === 'ON') {
            delete next[id];
        } else {
            next[id] = state;
        }

        const mustCount = Object.values(next).filter((s) => s === 'MUST').length;

        if (mustCount > descriptor.value.featureStates.maxMust) {
            message.value = `Höchstens ${descriptor.value.featureStates.maxMust} Pflichtmerkmale möglich.`;

            return;
        }

        profile.value.featureStates = next;
        await search();
    }
    async function setMinLabel(id: string) {
        if (!profile.value) {
            return;
        }

        profile.value.minLabel = id; await search();
    }
    async function setLimit(n: number) {
        if (!profile.value) {
            return;
        }

        profile.value.limit = n; await search();
    }
    function reset() {
        generation++; session++; api = undefined;
        config.value = null; view.value = null; profile.value = null; applied.value = null; result.value = null;
        status.value = 'idle'; message.value = ''; requeryReason.value = '';
        configs.clear(); probes.clear(); selected.clear(); siteProbes.clear(); sites.value = {}; availability.value = {};
    }

    return {
        config,
        descriptor,
        view,
        profile,
        minLabel,
        limit,
        applied,
        result,
        status,
        message,
        requeryReason,
        availability,
        ensureConfig,
        ensureLocalSite,
        isEntryVisible,
        load,
        setMetric,
        setPreset,
        setParameter,
        setFeatureState,
        setMinLabel,
        setLimit,
        apply: () => search(),
        reset,
    };
}

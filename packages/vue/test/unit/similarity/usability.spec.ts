import DSimilarityCompare from '../../../src/components/similarity/DSimilarityCompare.vue';
import DSimilarityControlBoolean from '../../../src/components/similarity/DSimilarityControlBoolean.vue';
import DSimilarityEqualizerColumn from '../../../src/components/similarity/DSimilarityEqualizerColumn.vue';
import DSimilarityGenericExplanation from '../../../src/components/similarity/DSimilarityGenericExplanation.vue';
import DSimilarityIndexStrip from '../../../src/components/similarity/DSimilarityIndexStrip.vue';
import DSimilarityParameterPanel from '../../../src/components/similarity/DSimilarityParameterPanel.vue';
import DSimilarityPresetPicker from '../../../src/components/similarity/DSimilarityPresetPicker.vue';
import DSimilarityResultList from '../../../src/components/similarity/DSimilarityResultList.vue';
import DSimilarityResultRow from '../../../src/components/similarity/DSimilarityResultRow.vue';
import DSimilarityStatusBar from '../../../src/components/similarity/DSimilarityStatusBar.vue';
import { defineComponent, h } from 'vue';
import { expect, it, vi } from 'vitest';
import { flushPromises } from '@vue/test-utils';
import { mountComponent } from '../../../src/testing';
import { DSimilarityWorkspace, createSimilarityRegistry } from '../../../src/components/similarity';
import { createSimilarityWorkspaceStore } from '../../../src/stores/similarity-workspace/module';
import { apiFor, cases, comparisonFor } from './helpers';

const sample = cases[0];

it('P1-1 P1-7 selects IGNORE from ON without expanding the strip and Escape restores focus', async () => {
    const feature = sample.view.queryFeatures.find((f) => f.settable)!;
    const { wrapper } = mountComponent(DSimilarityIndexStrip, {
        descriptor: sample.descriptor,
        features: [feature],
        states: {},
    });

    document.body.append(wrapper.element);

    const button = wrapper.get('button[aria-label]');

    await button.trigger('click');
    expect(wrapper.get('.feature-flow').classes()).toContain('collapsed');
    expect(wrapper.get('[role=menu]').classes()).toContain('absolute');
    await wrapper.findAll('[role=menuitemradio]')[2].trigger('click');
    expect(wrapper.emitted('update:state')).toEqual([[feature.id, 'IGNORE']]);
    await button.trigger('click');
    await wrapper.get('[role=menu]').trigger('keydown', { key: 'Escape' });
    expect(wrapper.find('[role=menu]').exists()).toBe(false);
    expect(document.activeElement).toBe(button.element);
    expect(wrapper.text()).not.toMatch(/· aktiv|· inaktiv/);
    wrapper.unmount();
});

it('should expose rank, label, incomplete coverage and a single match bar', async () => {
    const row = structuredClone(sample.result.results[0]);

    row.S = 0.581;
    row.C = 0.5;
    row.modalities[0].w = 0;
    row.modalities[1].assessable = false;

    const { wrapper } = mountComponent(DSimilarityResultRow, { descriptor: sample.descriptor, row });

    expect(wrapper.text()).toContain('Rangwert 0,58');
    expect(wrapper.text()).not.toMatch(/Gesamt:|Abdeckung:|Treffer/);
    expect(wrapper.text()).toContain('vergleichbar in');
    expect(wrapper.text()).toContain('nicht gewichtet');
    expect((wrapper.findAll('[data-score-bar]')[0].element as HTMLElement).style.background).toBe('var(--vc-color-border)');
    expect(wrapper.findAll('[role=img]')).toHaveLength(0);
    expect(wrapper.get('.similarity-hatched').text()).toBe('–');
    await wrapper.setProps({ row: { ...row, C: 1 } });
    expect(wrapper.text()).not.toContain('vergleichbar in');
    wrapper.unmount();
});

it('P1-2 inserts one threshold divider for LABEL and none for SCORE', async () => {
    const { descriptor } = sample;
    const high = descriptor.labels.find((l) => l.rank >= descriptor.hitMinRank)!;
    const low = descriptor.labels.find((l) => l.rank < descriptor.hitMinRank)!;
    const rows = [high, low, low].map((l, index) => ({
        ...sample.result.results[0],
        patientId: String(index),
        label: l.id,
    }));
    const { wrapper } = mountComponent(DSimilarityResultList, {
        descriptor,
        rows,
        sortMode: 'LABEL',
    });

    expect(wrapper.findAll('p').filter((p) => p.text().startsWith('Weitere Fälle'))).toHaveLength(1);
    await wrapper.setProps({ sortMode: 'SCORE' });
    expect(wrapper.text()).not.toContain('Weitere Fälle');
    wrapper.unmount();
});

it('P1-4 P2-3 places candidate classification before patients and keeps the dialog height while loading', async () => {
    const fixture = cases.find((c) => c.name === 'unseen-empty')!;
    const ready = comparisonFor(fixture);
    const { wrapper } = mountComponent(DSimilarityCompare, {
        descriptor: fixture.descriptor,
        comparison: {
            ...ready,
            status: 'loading',
            explained: null,
        },
        patient: fixture.view.patient,
    });

    expect(wrapper.get('[role=dialog]').classes()).toContain('h-[90vh]');
    expect(wrapper.text()).toContain('Vergleich wird geladen …');
    await wrapper.setProps({ comparison: ready });
    expect(wrapper.findAll('h3')[0].text()).toBe('Einstufung');
    expect(wrapper.get('[role=dialog]').classes()).toContain('h-[90vh]');
    expect(wrapper.get('[role=status]').classes()).toContain('sr-only');
    expect(wrapper.text()).toContain(`Rang ${ready.row.rank} · Rangwert`);
    wrapper.unmount();
});

it('P2-3 P2-4 separates one-sided findings, opens short lists and moves numeric details into titles', () => {
    const ref = {
        id: null,
        display: 'AADAT',
        code: 'AADAT',
        detail: null,
    };
    const match = {
        query: ref,
        candidate: ref,
        relation: {
            code: 'test',
            text: 'gleich',
            tone: 'EXACT',
            level: 4,
        },
        score: 0.15,
        inRow: false,
        group: null,
    };
    const { wrapper } = mountComponent(DSimilarityGenericExplanation, {
        explanation: {
            matches: [match, { ...match, query: null }, { ...match, candidate: null }],
            facts: [],
            notes: [],
            extra: null,
        },
    });

    expect(wrapper.text()).not.toMatch(/Wert:|Stufe|AADAT \(AADAT\)|– \//);
    expect(wrapper.get('[data-tone]').attributes('title')).toBe('Teilwert 0,15 · Vergleichsstufe 4');
    expect(wrapper.findAll('summary').map((s) => s.text())).toEqual(['Nur beim Indexpatienten (1)', 'Nur beim Vergleichsfall (1)']);
    expect(wrapper.findAll('details').every((d) => d.attributes('open') !== undefined)).toBe(true);
    wrapper.unmount();
});

it('P1-8 reset restores the preset request and explains replaced feature states', async () => {
    const { api } = apiFor(sample);
    const store = createSimilarityWorkspaceStore({ registry: createSimilarityRegistry() });

    await store.load(api, 'MTB', sample.view.patientId);
    await store.setFeatureState(sample.view.queryFeatures.find((f) => f.settable)!.id, 'MUST');

    const { preset } = (store.profile.value!);
    const { wrapper } = mountComponent(DSimilarityPresetPicker, {
        descriptor: sample.descriptor,
        value: preset,
        customised: true,
        parametersCustomised: false,
    });

    expect(wrapper.get('[aria-pressed=true]').text()).not.toContain('(angepasst)');

    const reset = wrapper.findAll('button').find((b) => b.text().includes('Auf Vorgabe zurücksetzen'))!;

    await reset.trigger('click');
    expect(wrapper.emitted('update:value')).toEqual([[preset]]);
    await store.setPreset(preset);
    expect(api.search.mock.calls.at(-1)![0].parameters).toEqual({});
    expect(api.search.mock.calls.at(-1)![0]).not.toHaveProperty('featureStates');
    expect(store.message.value).toBe(`Ihre Festlegungen zu Merkmalen wurden durch die Vorgabe „${sample.descriptor.presets.find((p) => p.id === preset)!.label}“ ersetzt.`);
    await wrapper.setProps({ customised: false });
    expect(wrapper.text()).not.toContain('Auf Vorgabe zurücksetzen');
    wrapper.unmount();
    store.reset();
});

it('P1-7 refuses more than maxMust with the new message', async () => {
    const { api, cfg } = apiFor(sample);

    cfg.metrics[0].featureStates.maxMust = 0;

    const store = createSimilarityWorkspaceStore({ registry: createSimilarityRegistry() });

    await store.load(api, 'MTB', sample.view.patientId);
    await store.setFeatureState(sample.view.queryFeatures.find((f) => f.settable)!.id, 'MUST');
    expect(store.message.value).toBe('Höchstens 0 Merkmale können „muss übereinstimmen“ sein.');
    expect(api.search).toHaveBeenCalledTimes(1);
    store.reset();
});

it('P2-1 announces updates for six seconds, clears on a new action and has no first-load message', async () => {
    vi.useFakeTimers();

    const { api } = apiFor(sample);
    const store = createSimilarityWorkspaceStore({ registry: createSimilarityRegistry() });

    try {
        await store.load(api, 'MTB', sample.view.patientId);
        expect(store.requeryReason.value).toBe('');
        await store.apply();
        expect(store.requeryReason.value).toBe('Ergebnis aktualisiert');
        await vi.advanceTimersByTimeAsync(5999);
        expect(store.requeryReason.value).toBe('Ergebnis aktualisiert');
        await vi.advanceTimersByTimeAsync(1);
        expect(store.requeryReason.value).toBe('');
        await store.apply();
        expect(store.requeryReason.value).toBe('Ergebnis aktualisiert');
        store.reset();
        expect(store.requeryReason.value).toBe('');
    } finally {
        store.reset(); vi.useRealTimers();
    }
});

it('P1-11 P2-9 P2-15 groups filters and rules, shows descriptions, shares and the empty-query hint', () => {
    const fixture = cases[1];
    const descriptor = structuredClone(fixture.descriptor);
    const advanced = descriptor.parameters.find((p) => p.visibility === 'ADVANCED')!;

    advanced.description = 'Sichtbare erweiterte Hilfe';
    descriptor.parameters.push({
        ...advanced,
        id: 'list-help',
        kind: 'STRING_LIST',
        default: [],
        description: 'Sichtbare Listenhilfe',
    });

    const filters = structuredClone(fixture.config.filters);

    filters[0].visibility = 'ADVANCED';

    const { wrapper } = mountComponent(DSimilarityParameterPanel, {
        descriptor,
        filters,
        parameters: { ...fixture.view.request.parameters, 'list-help': [] },
        preset: fixture.view.request.parameters,
        queryAssessable: { [descriptor.modalities[0].id]: false },
    });

    expect(wrapper.findAll('summary').some((s) => s.text() === 'Fallauswahl' && s.element.parentElement?.hasAttribute('open'))).toBe(true);

    for (const filter of fixture.config.filters) {
        if (filter.description) {
            expect(wrapper.findAll('p').some((p) => p.text() === filter.description)).toBe(true);
        }
    }

    expect(wrapper.findAllComponents(DSimilarityControlBoolean).filter((control) => control.props('spec').id === filters[0].id)).toHaveLength(1);
    expect(wrapper.text()).toContain(advanced.description);
    expect(wrapper.text()).toContain('Sichtbare Listenhilfe');
    expect(wrapper.text()).toContain('Gewichtung');
    expect(wrapper.text()).toContain('bestimmt die Reihenfolge der Liste');
    expect(wrapper.text()).toContain('Klicken oder Pfeiltasten ↑ ↓: Gewicht ändern');
    expect(wrapper.text()).toContain('%');
    expect(wrapper.findAll('summary').filter((s) => s.text() === 'Vergleichsregeln: wie Vorgabe')).toHaveLength(1);
    expect(wrapper.text()).toContain('Erweitert');
    expect(wrapper.text()).toContain('Diagnose: keine vergleichbaren Angaben beim Indexpatienten');
    wrapper.unmount();
});

it('P1-11 P2-11 shows selected case filters and readable counts without zero label counts', () => {
    const fixture = cases[1];
    const filters = fixture.config.filters.filter((f) => f.kind === 'BOOLEAN');
    const parameters = Object.fromEntries(filters.map((f, index) => [f.id, index !== 0]));
    const { descriptor } = fixture;
    const counts = { ...fixture.result.counts, byLabel: Object.fromEntries(descriptor.labels.map((l, index) => [l.id, index])) };
    const { wrapper } = mountComponent(DSimilarityStatusBar, {
        counts,
        descriptor,
        warnings: [],
        filters,
        parameters,
    });

    expect(wrapper.text()).toContain(`Durchsucht: ${filters.slice(1).map((f) => f.label).join(' und ')}`);
    expect(wrapper.text()).toContain(`${counts.checked} Fälle geprüft, davon ${counts.eligible} vergleichbar · ${counts.returned} angezeigt`);
    expect(wrapper.text()).not.toContain(`${descriptor.labels[0].text}: 0`);
    wrapper.unmount();
});

it('should show the legend and scope header and close patient details outside', async () => {
    const { api } = apiFor(sample);
    const { wrapper } = mountComponent(DSimilarityWorkspace, {
        api,
        useCase: 'MTB',
        patientId: sample.view.patientId,
        subtitle: 'Molekulares Tumorboard',
        backLink: '/patient',
        backLabel: 'Zum Patienten',
    }, {}, {
        onApp: (app) => app.component('NuxtLink', defineComponent({
            props: { to: String },
            setup: (props, { slots }) => () => h('a', { href: props.to, role: 'link' }, slots.default?.()),
        })), 
    });

    await flushPromises();
    expect(wrapper.get('h1').text()).toBe('Ähnliche Patienten');
    expect(wrapper.text()).toContain(`Molekulares Tumorboard · Indexpatient ${sample.view.patientId}`);

    const back = wrapper.findAll('[role=link]').find((link) => link.text().includes('Zum Patienten'))!;

    expect(back.exists()).toBe(true);
    expect(back.attributes('href')).toBe('/patient');
    expect(wrapper.text()).toContain(`So wird eingestuft: ${sample.result.labelLegend}`);
    expect(wrapper.findAll('summary').some((s) => s.text() === 'Legende')).toBe(false);

    const { sortMode } = (sample.descriptor.presets.find((p) => p.id === sample.result.request.preset)!);

    expect(wrapper.text()).toContain(sortMode === 'LABEL' ? 'Sortiert nach Einstufung, innerhalb einer Stufe nach der Gewichtung links.' : 'Sortiert nach der Gewichtung links. Die Einstufung folgt festen Regeln und ändert sich mit der Gewichtung nicht.');

    const details = wrapper.findAll('details').find((d) => d.get('summary').text() === 'Details')!;

    (details.element as HTMLDetailsElement).open = true;
    document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    expect((details.element as HTMLDetailsElement).open).toBe(false);
    wrapper.unmount();
});

it('P2-7 P2-8 offers retry on search failure and disables status controls with three skeletons on first search', async () => {
    const { api } = apiFor(sample);
    const { promise: gate, resolve: release } = Promise.withResolvers<void>();

    api.search.mockImplementationOnce(async () => {
        await gate;

        return sample.result;
    });

    const { wrapper } = mountComponent(DSimilarityWorkspace, {
        api,
        useCase: 'MTB',
        patientId: sample.view.patientId,
    });

    await flushPromises();

    const status = wrapper.getComponent(DSimilarityStatusBar);

    expect(status.get('select').attributes('disabled')).toBeDefined();
    expect(status.get('input').attributes('disabled')).toBeDefined();
    expect(wrapper.findAll('.animate-pulse')).toHaveLength(3);
    release();
    await flushPromises();
    api.search.mockRejectedValueOnce({ status: 500 });

    const min = status.get('select');

    await min.setValue(sample.descriptor.labels.at(-1)!.id);
    await flushPromises();
    expect(wrapper.text()).toContain('Die Suche konnte nicht ausgeführt werden.');
    expect(wrapper.text()).not.toContain('HTTP');

    const retry = wrapper.findAll('button').find((b) => b.text() === 'Erneut suchen')!;

    await retry.trigger('click');
    await flushPromises();
    expect(api.search).toHaveBeenCalledTimes(3);
    wrapper.unmount();
});

it('should describe the preset option when the tower value changes', async () => {
    const spec = sample.descriptor.parameters.find((p) => p.kind === 'WEIGHT_STEP')!;
    const { wrapper } = mountComponent(DSimilarityEqualizerColumn, {
        spec,
        value: spec.options![2].value,
        preset: spec.options![1].value,
    });

    expect(wrapper.get('[role=slider]').attributes('aria-valuetext')).toContain(`Vorgabe: ${spec.options![1].label}`);
    await wrapper.setProps({ value: spec.options![1].value });
    expect(wrapper.get('[role=slider]').attributes('aria-valuetext')).toBe(`${spec.options![1].label}; Vorgabe: ${spec.options![1].label}`);
    wrapper.unmount();
});

it('P1-3 displays the SCORE sort sentence without a null legend', async () => {
    const { api, cfg } = apiFor(sample);

    cfg.metrics[0].presets.forEach((preset) => {
        preset.sortMode = 'SCORE';
    });
    api.search.mockResolvedValue({ ...sample.result, labelLegend: null });
    api.getIndexPatient.mockResolvedValue({ ...sample.view, labelLegend: null });

    const { wrapper } = mountComponent(DSimilarityWorkspace, {
        api,
        useCase: 'MTB',
        patientId: sample.view.patientId,
    });

    await flushPromises();

    const sentence = 'Sortiert nach der Gewichtung links. Die Einstufung folgt festen Regeln und ändert sich mit der Gewichtung nicht.';

    expect(wrapper.text()).toContain(sentence);
    expect(wrapper.text()).not.toContain('So wird eingestuft:');
    wrapper.unmount();
});

it('P2-1 appends changed descriptor label counts after a search', async () => {
    const { api } = apiFor(sample);
    const store = createSimilarityWorkspaceStore({ registry: createSimilarityRegistry() });

    await store.load(api, 'MTB', sample.view.patientId);

    const label = sample.descriptor.labels[0];
    const old = sample.result.counts.byLabel![label.id];

    api.search.mockResolvedValueOnce({
        ...sample.result,
        counts: {
            ...sample.result.counts,
            byLabel: { ...sample.result.counts.byLabel, [label.id]: old + 1 },
        },
    });
    await store.apply();
    expect(store.requeryReason.value).toContain(` – ${label.symbol} ${label.text} ${old} → ${old + 1}`);
    store.reset();
});

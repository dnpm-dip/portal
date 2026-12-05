import DSimilarityCompare from '../../../src/components/similarity/DSimilarityCompare.vue';
import DSimilarityEqualizerColumn from '../../../src/components/similarity/DSimilarityEqualizerColumn.vue';
import DSimilarityGenericExplanation from '../../../src/components/similarity/DSimilarityGenericExplanation.vue';
import DSimilarityParameterPanel from '../../../src/components/similarity/DSimilarityParameterPanel.vue';
import DSimilarityResultRow from '../../../src/components/similarity/DSimilarityResultRow.vue';
import DSimilarityRowItems from '../../../src/components/similarity/DSimilarityRowItems.vue';
import DSimilarityStatusBar from '../../../src/components/similarity/DSimilarityStatusBar.vue';
import { expect, it, vi } from 'vitest';
import { flushPromises } from '@vue/test-utils';
import { mountComponent } from '../../../src/testing';
import { useSimilarityWorkspaceStore } from '../../../src/stores/similarity-workspace';
import type { SimilarityWorkspaceStore } from '../../../src/stores/similarity-workspace';
import { DSimilarityWorkspace } from '../../../src/components/similarity';
import { apiFor, cases, comparisonFor } from './helpers';

const sample = cases[0];

it.each(cases)('G1 status controls stay outside the live region for $name', async (fixture) => {
    const { api } = apiFor(fixture);
    let store!: SimilarityWorkspaceStore;
    const { wrapper } = mountComponent(DSimilarityWorkspace, {
        api,
        useCase: fixture.config.useCase,
        patientId: fixture.view.patientId,
    }, {}, {
        onApp: (app) => {
            store = useSimilarityWorkspaceStore(undefined, app);
        },
    });

    await flushPromises();

    const status = wrapper.getComponent(DSimilarityStatusBar);

    expect(status.findAll('select')).toHaveLength(1);
    expect(status.findAll('input[type="number"]')).toHaveLength(1);
    expect(status.findAll('details')).toHaveLength(0);

    for (const control of status.findAll('select, input, details')) {
        expect(control.element.closest('[aria-live]')).toBeNull();
    }

    expect(status.get('[aria-live="polite"]').text()).toContain(`${fixture.result.counts.checked} Fälle geprüft`);
    store.status = 'requerying';
    await flushPromises();
    expect(status.get('[aria-live="polite"]').text()).toContain('Ergebnis wird aktualisiert …');
    wrapper.unmount();
});

it('G1 RD diagnosis tower has no empty parameter disclosure', () => {
    const fixture = cases.find((c) => c.name === 'RD')!;
    const { wrapper } = mountComponent(DSimilarityParameterPanel, {
        descriptor: fixture.descriptor,
        parameters: fixture.view.request.parameters,
    });
    const diagnosis = wrapper.findAll('.equalizer-modality').find((column) => column.get('h2').text().includes('Diagnose'))!;

    expect(fixture.descriptor.id).toBe('dip-rd-v0');
    expect(diagnosis.find('[role="slider"]').exists()).toBe(true);
    expect(diagnosis.find('details').exists()).toBe(false);
    expect(wrapper.findAll('details').length).toBeGreaterThan(0);
    wrapper.unmount();
});

it('omits a repeated weight label while retaining the slider name and distinct labels', async () => {
    const descriptor = structuredClone(sample.descriptor);
    const spec = descriptor.parameters.find((p) => p.kind === 'WEIGHT_STEP')!;
    const modality = descriptor.modalities.find((m) => m.id === spec.modality)!;

    spec.label = modality.label;

    const { wrapper } = mountComponent(DSimilarityParameterPanel, { descriptor, parameters: sample.view.request.parameters });
    const column = wrapper.findAllComponents(DSimilarityEqualizerColumn).find((c) => c.props('spec').id === spec.id)!;

    expect(column.get('[role=slider]').attributes('aria-label')).toBe(modality.label);
    expect(column.findAll('span').filter((el) => el.text() === modality.label)).toHaveLength(0);
    spec.label = 'Eigenständige Gewichtsbeschriftung';
    await wrapper.setProps({ descriptor: structuredClone(descriptor) });
    expect(column.text()).toContain(spec.label);
    wrapper.unmount();
});

it.each(cases)('G3 places missing-data hints below all towers for $name', (fixture) => {
    const queryAssessable = Object.fromEntries(fixture.descriptor.modalities.map((m) => [m.id, false]));
    const { wrapper } = mountComponent(DSimilarityParameterPanel, {
        descriptor: fixture.descriptor,
        parameters: fixture.view.request.parameters,
        queryAssessable,
    });
    const grid = wrapper.get('.equalizer-grid');
    const notes = wrapper.findAll('.query-hint');

    expect(notes.map((note) => note.text())).toEqual(fixture.descriptor.modalities.map((m) => `${m.label}: keine vergleichbaren Angaben beim Indexpatienten`));

    for (const note of notes) {
        expect(note.element.closest('.equalizer-modality, .equalizer-grid')).toBeNull();
        expect(grid.element.compareDocumentPosition(note.element) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
        expect(note.element.parentElement).toBe(grid.element.parentElement);
    }

    wrapper.unmount();
});

it('G3 RD diagnosis hint leaves the common tower rows intact', () => {
    const fixture = cases.find((c) => c.name === 'RD')!;
    const { wrapper } = mountComponent(DSimilarityParameterPanel, {
        descriptor: fixture.descriptor,
        parameters: fixture.view.request.parameters,
        queryAssessable: { ...fixture.view.queryAssessable, diagnosis: false },
    });
    const columns = wrapper.findAll('.equalizer-modality');

    expect(wrapper.get('.query-hint').text()).toBe('Diagnose: keine vergleichbaren Angaben beim Indexpatienten');
    expect(columns).toHaveLength(4);

    for (const column of columns) {
        expect(column.find('.query-hint').exists()).toBe(false);
        expect(column.findAll('[role="slider"]')).toHaveLength(1);
        expect(column.element.children.length).toBe(columns[0].element.children.length);
    }

    wrapper.unmount();
});

it('shares a single explanation flow across the whole result row', () => {
    const { wrapper } = mountComponent(DSimilarityResultRow, { descriptor: sample.descriptor, row: sample.result.results[0] });
    const flows = wrapper.findAllComponents(DSimilarityRowItems);

    expect(flows).toHaveLength(1);
    expect(flows[0].element.parentElement?.tagName).toBe('ARTICLE');
    wrapper.unmount();
});

it('fits chips by available width, counts overflow, and remeasures on resize', async () => {
    let resize = () => {};
    const disconnect = vi.fn();

    vi.stubGlobal('ResizeObserver', class {
        constructor(callback: () => void) {
            resize = callback;
        }
        observe() {}
        disconnect = disconnect;
    });

    const explanation = {
        matches: [],
        facts: [],
        extra: null,
        notes: Array.from({ length: 5 }, (_, i) => ({
            code: String(i),
            text: `Vollständiger Hinweis ${i}`,
            tone: 'INFO' as const,
            inRow: true,
            group: null,
        })),
    };
    const { wrapper } = mountComponent(DSimilarityRowItems, { items: [explanation] });

    // Vue owns no text child in this span: only measure() fills it.
    expect(wrapper.get('[aria-hidden=true]').text()).toBe('');

    let width = 400;

    Object.defineProperty(wrapper.element, 'clientWidth', { get: () => width });
    wrapper.findAll('[title]').forEach((chip) => {
        vi.spyOn(chip.element, 'getBoundingClientRect').mockReturnValue({ width: 100 } as DOMRect);
    });
    vi.spyOn(wrapper.get('[aria-hidden=true]').element, 'getBoundingClientRect').mockReturnValue({ width: 20 } as DOMRect);
    resize(); await flushPromises();
    expect(wrapper.text()).toContain('+2');
    expect(wrapper.findAll('[data-chip].overflow-chip')).toHaveLength(2);
    expect(wrapper.findAll('.sr-only').map((chip) => chip.text())).toEqual(['Vollständiger Hinweis 3', 'Vollständiger Hinweis 4']);
    expect(wrapper.findAll('[title]')[0].attributes('title')).toBe('Vollständiger Hinweis 0');
    width = 440; resize(); await flushPromises();
    expect(wrapper.findAll('[data-chip].overflow-chip')).toHaveLength(1);
    width = 700; resize(); await flushPromises();
    expect(wrapper.findAll('[data-chip].overflow-chip')).toHaveLength(0);
    wrapper.unmount();
    expect(disconnect).toHaveBeenCalledOnce();
    vi.unstubAllGlobals();
});

it('renders informational notes without an unsupported Unicode marker', () => {
    const { wrapper } = mountComponent(DSimilarityGenericExplanation, {
        explanation: {
            matches: [],
            facts: [],
            extra: null,
            notes: [{
                code: 'note',
                text: 'Entität passt (gleicher Code oder gleicher Dreisteller).',
                tone: 'INFO',
                inRow: false,
                group: null,
            }],
        },
    });

    expect(wrapper.get('[data-tone=INFO]').text()).toBe('Entität passt (gleicher Code oder gleicher Dreisteller).');
    wrapper.unmount();
});

it('G1.7 P2-4 keeps matched pairs first and separates one-sided items in response order', () => {
    const feature = (display: string) => ({
        display,
        code: null,
        id: null,
        detail: null,
    });
    const match = (query: ReturnType<typeof feature> | null, candidate: ReturnType<typeof feature> | null) => ({
        query,
        candidate,
        relation: null,
        score: null,
        inRow: false,
        group: 'Shared group',
    });
    const { wrapper } = mountComponent(DSimilarityGenericExplanation, {
        explanation: {
            matches: [match(null, feature('Zuerst')), match(feature('Paar A'), feature('Paar B')), match(feature('Danach'), null), match(feature('Paar C'), feature('Paar D'))],
            facts: [],
            notes: [{
                code: 'note',
                text: 'Notiz nach den Matches',
                tone: 'INFO',
                inRow: false,
                group: null,
            }],
            extra: null,
        },
    });
    const details = wrapper.findAll('details');

    expect(details).toHaveLength(2);
    expect(details.every((d) => d.attributes('open') !== undefined)).toBe(true);
    expect(details.map((d) => d.get('summary').text())).toEqual(['Nur beim Indexpatienten (1)', 'Nur beim Vergleichsfall (1)']);
    expect(details.map((d) => d.get('p').text())).toEqual(['Danach', 'Zuerst']);
    expect(wrapper.findAll('[data-tone]').map((el) => el.text())).toEqual(['Paar A / Paar B', 'Paar C / Paar D', 'Notiz nach den Matches']);
    wrapper.unmount();
});

it('keeps the new disclosure summaries in the dialog keyboard focus loop', async () => {
    const { wrapper } = mountComponent(DSimilarityCompare, {
        descriptor: sample.descriptor,
        comparison: comparisonFor(sample),
        patient: sample.view.patient,
    });

    const root = wrapper.element;

    document.body.append(root);

    const close = wrapper.get('button').element as HTMLButtonElement;
    const lastSummary = wrapper.findAll('summary').at(-1)!.element;

    close.focus();
    await wrapper.get('[role=dialog]').trigger('keydown', { key: 'Tab', shiftKey: true });
    expect(document.activeElement).toBe(lastSummary);
    await wrapper.get('[role=dialog]').trigger('keydown', { key: 'Tab' });
    expect(document.activeElement).toBe(close);
    wrapper.unmount(); root.remove();
});

it('G1.6 row items keep candidate and modality order, chip texts, tones and null placeholders without headings', () => {
    const { wrapper } = mountComponent(DSimilarityRowItems, {
        items: [
            {
                matches: [{
                    display: 'Indexmerkmal',
                    relation: 'Verwandt',
                    tone: 'PARTIAL',
                }, {
                    display: null,
                    relation: null,
                    tone: 'NONE',
                }],
                facts: [{
                    label: 'Messwert',
                    query: null,
                    candidate: 'zwei',
                }],
                notes: [{ text: 'Gesamthinweis', tone: 'CONFLICT' }],
            },
            {
                matches: [{
                    display: 'Modalitätsmerkmal',
                    relation: 'Identisch',
                    tone: 'EXACT',
                }],
                facts: [],
                notes: [{ text: 'Weitere Notiz', tone: 'WARN' }],
            },
        ],
    });
    const chips = wrapper.findAll('[data-chip]');

    expect(chips.map((chip) => chip.text())).toEqual([
        '≈ Indexmerkmal · Verwandt',
        '–',
        'Messwert: – / zwei',
        '⚠ Widerspruch: Gesamthinweis',
        '= Modalitätsmerkmal · Identisch',
        '⚠ Hinweis: Weitere Notiz',
    ]);
    expect(chips.map((chip) => chip.attributes('data-tone'))).toEqual(['PARTIAL', 'NONE', 'NONE', 'CONFLICT', 'EXACT', 'WARN']);
    expect(chips.map((chip) => chip.attributes('title'))).toEqual(chips.map((chip) => chip.text()));
    expect(wrapper.find('h4').exists()).toBe(false);
    wrapper.unmount();
});

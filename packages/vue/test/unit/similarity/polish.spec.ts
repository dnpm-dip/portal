import { expect, it, vi } from 'vitest';
import { flushPromises } from '@vue/test-utils';
import { mountComponent } from '../../../src/testing';
import { useSimilarityWorkspaceStore } from '../../../src/stores/similarity-workspace';
import type { SimilarityWorkspaceStore } from '../../../src/stores/similarity-workspace';
import {
    DSimilarityCompare,
    DSimilarityEqualizerColumn,
    DSimilarityGenericExplanation,
    DSimilarityParameterPanel,
    DSimilarityResultRow,
    DSimilarityRowItems,
    DSimilarityStatusBar,
    DSimilarityWorkspace,
} from '../../../src/components/similarity';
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
    expect(status.findAll('details')).toHaveLength(1);

    for (const control of status.findAll('select, input, details')) {
        expect(control.element.closest('[aria-live]')).toBeNull();
    }

    expect(status.get('[aria-live="polite"]').text()).toContain(`Geprüft: ${fixture.result.counts.checked}`);
    store.status = 'requerying';
    await flushPromises();
    expect(status.get('[aria-live="polite"]').text()).toContain('Wird berechnet …');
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
    expect(wrapper.findAll('.equalizer-disclosure').length).toBeGreaterThan(0);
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

it('places the inactive note after the tower value and before its disclosure', () => {
    const spec = sample.descriptor.parameters.find((p) => p.kind === 'WEIGHT_STEP')!;
    const { wrapper } = mountComponent(DSimilarityParameterPanel, {
        descriptor: sample.descriptor,
        parameters: sample.view.request.parameters,
        queryAssessable: { [spec.modality!]: false },
    });
    const column = wrapper.findAllComponents(DSimilarityEqualizerColumn).find((c) => c.props('spec').id === spec.id)!;
    const note = wrapper.findAll('p').find((el) => el.text() === 'Keine aktiven Merkmale')!;

    expect(column.element.compareDocumentPosition(note.element) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(note.element.nextElementSibling?.tagName).toBe('DETAILS');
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
                text: 'Entität konkordant',
                tone: 'INFO',
                inRow: false,
                group: null,
            }],
        },
    });

    expect(wrapper.get('[data-tone=INFO]').text()).toBe('Entität konkordant');
    wrapper.unmount();
});

it('keeps matched pairs first and one-sided items closed in response order', () => {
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
    const details = wrapper.get('details');

    expect(details.attributes('open')).toBeUndefined();
    expect(details.get('summary').text()).toBe('nur bei einem Patienten: 2');
    expect(wrapper.findAll('h4').map((heading) => heading.text())).toEqual(['Shared group', 'Shared group']);
    expect(details.findAll('[data-tone]').map((el) => el.text())).toEqual(['– / Zuerst', 'Danach / –']);
    expect(wrapper.findAll('[data-tone]').map((el) => el.text())).toEqual([
        'Paar A / Paar B',
        'Paar C / Paar D',
        '– / Zuerst',
        'Danach / –',
        'Notiz nach den Matches',
    ]);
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

import { enableAutoUnmount, flushPromises } from '@vue/test-utils';
import DSimilarityResultRow from '../../../src/components/core/similarity/DSimilarityResultRow.vue';

import {
    afterEach,
    describe,
    expect,
    it,
    vi,
} from 'vitest';

import { mountComponent } from '../../../src/testing';

import {
    cases,
} from './helpers';

import DSimilarityRowItems from '../../../src/components/core/similarity/DSimilarityRowItems.vue';

afterEach(async () => {
    await flushPromises();
    vi.useRealTimers();
    vi.restoreAllMocks();
    document.body.replaceChildren();
});
enableAutoUnmount(afterEach);

describe('DSimilarityResultRow', () => {
    describe.each(cases)('DSimilarityResultRow', (fixture) => {
        const {
            descriptor,

            result,

        } = fixture;

        it('should show labels, scores, summaries and only the row items supplied', async () => {
            const row = structuredClone(result.results[0]);
            const { wrapper } = mountComponent(DSimilarityResultRow, { descriptor, row });

            await flushPromises();

            const label = descriptor.labels.find((l) => l.id === row.label)!;

            expect(wrapper.text()).toContain(`${label.symbol ? `${label.symbol} ` : ''}${label.text}`);

            for (const modality of descriptor.modalities) {
                expect(wrapper.text()).toContain(modality.label);
            }

            for (const score of row.modalities) {
                for (const note of score.rowItems.notes) {
                    expect(wrapper.text()).toContain(note.text);
                }
            }

            if (row.modalities.length) {
                row.modalities[0].w = 1;
                row.modalities[0].step = 1;
                row.modalities[0].assessable = false;
                await wrapper.setProps({ row: structuredClone(row) });
                expect(wrapper.get('.similarity-hatched').text()).toBe('–');
                row.modalities[0].assessable = true;
                row.modalities[0].s = null;
                await wrapper.setProps({ row: structuredClone(row) });
                expect(wrapper.text()).toContain('–');
            }

            expect(wrapper.text()).toContain('–');
            await wrapper.findAll('button')[0].trigger('click');
            expect(wrapper.emitted('compare')).toHaveLength(1);
            wrapper.unmount();
        });
    });
});

describe('DSimilarityResultRow', () => {
    it('should respect percentile and absent scales and preserve row item order', async () => {
        const fixture = cases[0];
        const row = structuredClone(fixture.result.results[0]);

        row.modalities[0].s = 73;
        row.modalities[0].assessable = true;
        row.modalities[0].rowItems = {
            matches: [],
            facts: [],
            notes: [
                { text: 'Zuerst', tone: 'INFO' },
                { text: 'Danach', tone: 'INFO' },
            ],
        };

        const descriptor = { ...fixture.descriptor, modalityScale: { kind: 'PERCENTILE', text: null } };
        const { wrapper } = mountComponent(DSimilarityResultRow, { descriptor, row });

        await flushPromises();

        expect(wrapper.text().indexOf('Zuerst')).toBeLessThan(wrapper.text().indexOf('Danach'));
        expect(wrapper.text()).not.toContain('Verborgen');
        await wrapper.setProps({ descriptor: { ...descriptor, modalityScale: { kind: 'NONE', text: null } } });
        expect(wrapper.text()).not.toContain('73.0');
        wrapper.unmount();
    });
});

describe('DSimilarityResultRow', () => {
    const sample = cases[0];

    describe('DSimilarityResultRow', () => {
        it.each(['score', 'reason', 'contribution'])('should render the %s fact in accessible text', async (kind) => {
            const row = structuredClone(sample.result.results[0]);

            row.modalities[0].assessable = false;
            row.modalities[0].step = 1;
            row.modalities[0].w = 1;

            const rendered = mountComponent(DSimilarityResultRow, { row, descriptor: sample.descriptor }).wrapper;

            await flushPromises();

            expect(rendered.text()).toContain(`Rangwert ${row.S.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`);

            const scoreText = `Rangwert ${row.S.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

            expect(rendered.text().split(scoreText)).toHaveLength(2);

            const reasonText = 'nicht vergleichbar: Angaben fehlen bei einem der beiden Patienten';
            const text = rendered.findAll('span').find((node) => {
                if (kind === 'score') {
                    return node.text() === scoreText;
                }

                return kind === 'reason' ? node.text() === reasonText : node.text().startsWith('Beitrag zur Reihenfolge:');
            })!;

            expect(text.exists()).toBe(true);
            expect(rendered.text().indexOf(sample.descriptor.modalities[0].label)).toBeLessThan(rendered.text().indexOf(reasonText));
        });
        it('should state the weight-off fact once in the modality cell accessible text', async () => {
            const row = structuredClone(sample.result.results[0]);

            row.modalities[0].w = 0;
            row.modalities[0].step = 0;

            const { wrapper } = mountComponent(DSimilarityResultRow, { row, descriptor: sample.descriptor });

            await flushPromises();

            const badge = wrapper.findAll('span').find((node) => node.text() === 'nicht gewichtet')!;
            const cell = badge.element.parentElement!.parentElement!;

            expect(cell.textContent).toContain(sample.descriptor.modalities[0].label);
            expect(cell.textContent.match(/nicht gewichtet|Gewicht „aus“: zählt nicht für die Reihenfolge/g)).toEqual(['nicht gewichtet']);
        });
    });
});

describe('DSimilarityResultRow', () => {
    const sample = cases[0];

    it('should share a single explanation flow across the whole result row', async () => {
        const { wrapper } = mountComponent(DSimilarityResultRow, { descriptor: sample.descriptor, row: sample.result.results[0] });

        await flushPromises();

        const flows = wrapper.findAllComponents(DSimilarityRowItems);

        expect(flows).toHaveLength(1);
        expect(flows[0].element.parentElement?.tagName).toBe('ARTICLE');
        wrapper.unmount();
    });
});

describe('DSimilarityResultRow', () => {
    const sample = cases[0];

    it('should expose rank, label and incomplete coverage', async () => {
        const row = structuredClone(sample.result.results[0]);

        row.S = 0.581;
        row.C = 0.5;
        row.modalities[0].w = 0;
        row.modalities[1].assessable = false;

        const { wrapper } = mountComponent(DSimilarityResultRow, { descriptor: sample.descriptor, row });

        await flushPromises();

        expect(wrapper.text()).toContain('Rangwert 0,58');
        expect(wrapper.text()).not.toMatch(/Gesamt:|Abdeckung:|Treffer/);
        expect(wrapper.text()).toContain('vergleichbar in');
        expect(wrapper.text()).toContain('nicht gewichtet');
        expect(wrapper.findAll('[role=img]')).toHaveLength(0);
        expect(wrapper.get('.similarity-hatched').text()).toBe('–');
        await wrapper.setProps({ row: { ...row, C: 1 } });
        expect(wrapper.text()).not.toContain('vergleichbar in');
        wrapper.unmount();
    });
});

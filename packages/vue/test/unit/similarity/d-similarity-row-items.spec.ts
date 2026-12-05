import {
    afterEach,
    describe,
    expect,
    it,
    vi,
} from 'vitest';

import { enableAutoUnmount, flushPromises } from '@vue/test-utils';

import { mountComponent } from '../../../src/testing';

import DSimilarityRowItems from '../../../src/components/core/similarity/DSimilarityRowItems.vue';

afterEach(async () => {
    await flushPromises();
    vi.useRealTimers();
    vi.restoreAllMocks();
    document.body.replaceChildren();
});
enableAutoUnmount(afterEach);

describe('DSimilarityRowItems', () => {
    it('should fit chips by available width, counts overflow, and remeasures on resize', async () => {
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

        await flushPromises();

        // Vue owns no text child in this span: only measure() fills it.
        expect(wrapper.get('[aria-hidden=true]').text()).toBe('');

        let width = 400;

        Object.defineProperty(wrapper.element, 'clientWidth', { get: () => width });
        wrapper.findAll('[title]').forEach((chip) => {
            vi.spyOn(chip.element, 'getBoundingClientRect').mockReturnValue({ width: 100 } as DOMRect);
        });
        vi.spyOn(wrapper.get('[aria-hidden=true]').element, 'getBoundingClientRect').mockReturnValue({ width: 20 } as DOMRect);
        resize();
        await flushPromises();
        expect(wrapper.text()).toContain('+2');
        expect(wrapper.findAll('[data-chip][aria-hidden=true]')).toHaveLength(2);
        expect(wrapper.findAll('.sr-only').map((chip) => chip.text())).toEqual(['Vollständiger Hinweis 3', 'Vollständiger Hinweis 4']);
        expect(wrapper.findAll('[data-chip]')[0].attributes('title')).toBe('Vollständiger Hinweis 0');
        width = 440;
        resize();
        await flushPromises();
        expect(wrapper.findAll('[data-chip][aria-hidden=true]')).toHaveLength(1);
        width = 10;
        resize();
        await flushPromises();
        expect(wrapper.findAll('[data-chip]:not([aria-hidden=true])').map((chip) => chip.text())).toEqual(['Vollständiger Hinweis 0']);
        expect(wrapper.text()).toContain('+4 weitere');
        width = 700;
        resize();
        await flushPromises();
        expect(wrapper.findAll('[data-chip][aria-hidden=true]')).toHaveLength(0);
        wrapper.unmount();
        expect(disconnect).toHaveBeenCalledOnce();
        vi.unstubAllGlobals();
    });
    it('should row items keep candidate and modality order, chip texts, tones and null placeholders without headings', async () => {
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

        await flushPromises();

        const chips = wrapper.findAll('[data-chip]');

        expect(chips.map((chip) => chip.text())).toEqual([
            'Widerspruch: Gesamthinweis',
            'Indexmerkmal · Verwandt',
            '–',
            'Messwert: – / zwei',
            'Modalitätsmerkmal · Identisch',
            'Hinweis: Weitere Notiz',
        ]);
        expect(chips.map((chip) => chip.attributes('data-tone'))).toEqual(['CONFLICT', 'PARTIAL', 'NONE', 'NONE', 'EXACT', 'WARN']);
        expect(chips.map((chip) => chip.attributes('title'))).toEqual(chips.map((chip) => chip.text()));
        expect(wrapper.find('h4').exists()).toBe(false);
        wrapper.unmount();
    });
});

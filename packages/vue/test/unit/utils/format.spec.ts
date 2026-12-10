import { describe, expect, it } from 'vitest';
import {
    codingDisplay,
    formatAge,
    formatDate,
    formatPeriod,
    germanDisplay,
} from '../../../src';

describe('format helpers', () => {
    it.each([
        ['2026-01-18', '18.01.2026'],
        ['2016-12', '12.2016'],
        ['2026-01-18T10:00:00Z', '18.01.2026'],
        ['unbekannt', 'unbekannt'],
        [undefined, ''],
    ])('formats %s as %s', (value, expected) => {
        expect(formatDate(value)).toBe(expected);
    });

    it('formats periods', () => {
        expect(formatPeriod({ start: '2026-01-18', end: '2026-02-03' })).toBe('18.01.2026 – 03.02.2026');
        expect(formatPeriod({ start: '2026-01-18' })).toBe('seit 18.01.2026');
        expect(formatPeriod(undefined)).toBe('');
    });

    it('translates age units', () => {
        expect(formatAge({ value: 77, unit: 'Years' })).toBe('77 Jahre');
        expect(formatAge({ value: 1, unit: 'years' })).toBe('1 Jahr');
        expect(formatAge({ value: 5, unit: 'Months' })).toBe('5 Monate');
        expect(formatAge({ value: 3, unit: 'Fortnights' })).toBe('3 Fortnights');
    });

    it.each([
        ['Heterozygous', 'heterozygot'],
        ['Homozygous', 'homozygot'],
        ['Pathogenic', 'pathogen'],
        ['Likely pathogenic', 'wahrscheinlich pathogen'],
        ['Uncertain significance', 'unklare Signifikanz'],
        ['Exome', 'Exom'],
        ['Genome', 'Genom'],
        ['Mutations per megabase', 'Mut/Mb'],
        ['Variant in context of patient\'s disease', 'Variant in context of patient\'s disease'],
        [undefined, ''],
    ])('translates the backend display %s', (value, expected) => {
        expect(germanDisplay(value)).toBe(expected);
    });

    it('translates codings and plain strings alike', () => {
        expect(codingDisplay({ code: 'het', display: 'Heterozygous' })).toBe('heterozygot');
        expect(codingDisplay({ code: 'exome' })).toBe('Exom');
        expect(codingDisplay('Genome')).toBe('Genom');
        expect(codingDisplay(null)).toBe('');
    });
});

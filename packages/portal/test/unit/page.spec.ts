import { shortId } from '@dnpm-dip/kit';
import { describe, expect, it } from 'vitest';
import { formatPageTitle, resolvePageTitle, resolveSidebarPath } from '../../core/navigation/page';

const pseudonym = 'cde81e4f-0000-4bad-9a11-3f6b1b2a7c01';

describe('page titles', () => {
    it.each([
        ['/', 'Startseite'],
        ['/mtb/', 'Suche · MTB'],
        ['/mtb/patients', 'Eigene Fälle · MTB'],
        ['/rd/patients/3G8RQ5', 'Patient öffnen · RD'],
        ['/rd/validation', 'Validierungsmeldungen · RD'],
        ['/mtb/query/q-1', 'Suchergebnis · MTB'],
        ['/login', 'Anmelden'],
        ['/unknown', undefined],
    ])('%s → %s', (path, title) => {
        expect(resolvePageTitle(path)).toBe(title);
    });

    it('names patient pages by short code, never by pseudonym', () => {
        const code = shortId(pseudonym);
        const record = resolvePageTitle(`/mtb/query/q-1/patients/${encodeURIComponent(pseudonym)}/diagnostics`);
        const similarity = resolvePageTitle(`/rd/similarity/${encodeURIComponent(pseudonym)}`);

        expect(record).toBe(`Patient ${code} · MTB`);
        expect(similarity).toBe(`Ähnliche Patienten zu ${code} · RD`);
        expect(`${record}${similarity}`).not.toContain(pseudonym);
    });

    it('appends the portal name', () => {
        expect(formatPageTitle('Eigene Fälle · MTB')).toBe('Eigene Fälle · MTB · DNPM:DIP');
        expect(formatPageTitle('')).toBe('DNPM:DIP');
        expect(formatPageTitle(undefined)).toBe('DNPM:DIP');
    });
});

describe('sidebar path', () => {
    it.each([
        ['/mtb/query/q-1/patients/x', '/mtb/patients?page=2&sort=-id', '/mtb/patients'],
        ['/rd/similarity/x', '/rd/patients', '/rd/patients'],
        ['/rd/query/q-1/patients/x', '/mtb/patients', '/rd/query/q-1/patients/x'],
        ['/mtb/query/q-1/patients/x', '/mtb/query/q-1/patients/x', '/mtb/query/q-1/patients/x'],
        ['/mtb/query/q-1/patients/x', undefined, '/mtb/query/q-1/patients/x'],
        ['/mtb/validation', '/mtb/patients', '/mtb/validation'],
        ['/mtb/query/q-1', 'https://evil.example/mtb/patients', '/mtb/query/q-1'],
    ])('%s from %s → %s', (path, from, expected) => {
        expect(resolveSidebarPath(path, from)).toBe(expected);
    });
});

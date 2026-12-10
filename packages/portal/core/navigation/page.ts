import { shortId } from '@dnpm-dip/kit';

const USE_CASES: Record<string, string> = {
    mtb: 'MTB',
    rd: 'RD',
};

export const PAGE_TITLE_SUFFIX = 'DNPM:DIP';

function decode(value: string): string {
    try {
        return decodeURIComponent(value);
    } catch {
        return value;
    }
}

function useCasePageTitle(segments: string[]): string | undefined {
    const [section, id, sub, patientId] = segments;

    switch (section) {
        case undefined:
            return 'Suche';
        case 'patients':
            return id ? 'Patient öffnen' : 'Eigene Fälle';
        case 'similarity':
            return id ? `Ähnliche Patienten zu ${shortId(decode(id))}` : 'Ähnliche Patienten';
        case 'query':
            return sub === 'patients' && patientId ? `Patient ${shortId(decode(patientId))}` : 'Suchergebnis';
        case 'validation':
            return 'Validierungsmeldungen';
        default:
            return undefined;
    }
}

/**
 * Default document title for a route path, without the portal suffix. Pseudonyms never appear in
 * it (titles end up in the browser history); patient pages show the short code instead.
 */
export function resolvePageTitle(path: string): string | undefined {
    const segments = path.split(/[?#]/)[0]!.split('/').filter(Boolean);
    const [first, ...rest] = segments;

    if (!first) {
        return 'Startseite';
    }

    const useCase = USE_CASES[first.toLowerCase()];

    if (useCase) {
        const title = useCasePageTitle(rest);

        return title ? `${title} · ${useCase}` : useCase;
    }

    switch (first) {
        case 'login':
            return 'Anmelden';
        case 'logout':
            return 'Abmelden';
        case 'admin':
            return 'Administration';
        default:
            return undefined;
    }
}

export function formatPageTitle(title?: string | null): string {
    return title ? `${title} · ${PAGE_TITLE_SUFFIX}` : PAGE_TITLE_SUFFIX;
}

/**
 * Path the sidebar highlights: a record or similarity page opened from "Eigene Fälle"
 * (`?from=/{uc}/patients…`) belongs to "Eigene Fälle", not to "Suche".
 */
export function resolveSidebarPath(path: string, from: unknown): string {
    if (typeof from !== 'string') {
        return path;
    }

    const match = /^\/([a-z]+)\/patients\/?(?:[?#]|$)/i.exec(from);

    if (!match || !USE_CASES[match[1]!.toLowerCase()]) {
        return path;
    }

    const useCase = match[1]!.toLowerCase();

    if (!new RegExp(`^/${useCase}/(query|similarity)/`, 'i').test(path)) {
        return path;
    }

    return `/${useCase}/patients`;
}

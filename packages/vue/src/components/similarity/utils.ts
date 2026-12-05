export function marker(tone: string) {
    if (tone === 'CONFLICT') {
        return '⚠ Widerspruch: ';
    }

    if (tone === 'WARN') {
        return '⚠ Hinweis: ';
    }

    if (tone === 'EXACT') {
        return '= ';
    }

    if (tone === 'PARTIAL') {
        return '≈ ';
    }

    return '';
}

export function numberText(value: number, digits = 2) {
    return value.toLocaleString('de-DE', { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

export function featureStateText(state: string, action = false) {
    if (state === 'MUST') {
        return 'muss übereinstimmen';
    }

    if (state === 'IGNORE') {
        return action ? 'nicht berücksichtigen' : 'nicht berücksichtigt';
    }

    return action ? 'berücksichtigen' : 'berücksichtigt';
}

export function similarityBackLink(useCase: string, from: unknown) {
    const prefix = `/${useCase.toLowerCase()}`;

    if (typeof from === 'string') {
        try {
            const url = new URL(from, window.location.origin);

            if (url.origin === window.location.origin && url.pathname.startsWith(`${prefix}/query/`)) {
                return url.pathname + url.search + url.hash;
            }
        } catch {
            return prefix;
        }
    }

    return prefix;
}

export function similarityBackLabel(link: string) {
    const path = link.split(/[?#]/)[0] ?? '';

    if (/^\/(mtb|rd)\/query\/[^/]+\/patients\/[^/]+$/.test(path)) {
        return 'Zum Patienten';
    }

    return /^\/(mtb|rd)\/query\/[^/]+\/patients$/.test(path) ? 'Zur Trefferliste' : 'Zur Suche';
}

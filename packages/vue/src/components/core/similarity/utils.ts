export function toneClass(tone : string) {
    if (tone === 'EXACT' || tone === 'HIGH') {
        return 'bg-success-500/10 text-success-600';
    }

    if (tone === 'PARTIAL' || tone === 'WARN' || tone === 'MEDIUM') {
        return 'bg-warning-500/10 text-warning-600';
    }

    if (tone === 'CONFLICT') {
        return 'bg-error-500/10 text-error-600';
    }

    return tone === 'LOW' ? 'text-fg-muted' : '';
}

export function toneIcon(tone : string) {
    if (tone === 'CONFLICT' || tone === 'WARN') {
        return 'fa6-solid:triangle-exclamation';
    }

    if (tone === 'EXACT') {
        return 'fa6-solid:equals';
    }

    return tone === 'PARTIAL' ? 'fa6-solid:approx-equal' : undefined;
}

export function marker(tone : string) {
    if (tone === 'CONFLICT') {
        return 'Widerspruch: ';
    }

    return tone === 'WARN' ? 'Hinweis: ' : '';
}

export function numberText(value : number, digits = 2) {
    return value.toLocaleString('de-DE', { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

export function featureStateText(state : string, action = false) {
    if (state === 'MUST') {
        return 'muss übereinstimmen';
    }

    if (state === 'IGNORE') {
        return action ? 'nicht berücksichtigen' : 'nicht berücksichtigt';
    }

    return action ? 'berücksichtigen' : 'berücksichtigt';
}

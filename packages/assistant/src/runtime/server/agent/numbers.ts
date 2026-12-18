/**
 * Number check: finds the numbers in an answer text (German format) and verifies
 * each against the numbers occurring in the turn's tool results.
 *
 * German format: `.` is a thousands separator (`10.329` = 10329), `,` is the
 * decimal separator (`3,0` = 3.0), a space can be a thousands separator (`1 234` = 1234).
 *
 * Digits that are part of a code or token are ignored: `C34`, `C34.1`, `HP:0001166`,
 * `8140/3`, `HGNC:6407`, `c.35G>T`, `p.(Gly12Cys)`, `q1`.
 *
 * Percentages (a number directly followed by `%`) may be rounded to 0 or 1 decimal
 * place; a tolerance of ±0.05 is allowed for them. All other numbers must match
 * exactly.
 */

interface IFoundNumber {
    /** As written in the text, e.g. `10.329` or `3,0`. */
    raw: string;
    value: number;
    isPercent: boolean;
}

/**
 * Masks code/token patterns by replacing them with spaces, so the number
 * regex does not pick up digits that belong to a code.
 */
function maskCodes(text: string): string {
    return text
        // HGVS notation: p.(Gly12Cys), c.35G>T
        .replace(/[cp]\.\([^)]*\)/g, ' ')
        .replace(/[cp]\.\d+[A-Za-z]>[A-Za-z]/g, ' ')
        // Prefixed catalogs: HP:0001166, HGNC:6407
        .replace(/[A-Za-z]+:\d[\w.]*/g, ' ')
        // Slash codes: 8140/3
        .replace(/\d+\/\d+/g, ' ')
        // Letter-prefixed codes: C34, C34.1 (ICD-O, ICD-10, ...)
        .replace(/[A-Za-z]+\d+(?:\.\d+)*/g, ' ')
        // Query handles: q1, q2
        .replace(/\bq\d+\b/g, ' ');
}

/** Parses a German-formatted number string into a JS number. */
function parseGermanNumber(raw: string): number {
    // Remove thousands separators (dot and space), then replace the decimal comma.
    const normalized = raw.replace(/[.\s]/g, '').replace(',', '.');

    return Number.parseFloat(normalized);
}

/** Finds all numbers in the text, skipping codes and tokens. */
export function findNumbers(text: string): IFoundNumber[] {
    const masked = maskCodes(text);
    const results: IFoundNumber[] = [];
    // German number: groups of thousands separated by `.` or space, optional decimal comma.
    const re = /\d{1,3}(?:[.\s]\d{3})+(?:,\d+)?|\d+(?:,\d+)?/g;
    let match: RegExpExecArray | null;

    while ((match = re.exec(masked)) !== null) {
        const raw = match[0];
        // Check the original text at the same position for a trailing `%`.
        const after = text.slice(match.index + raw.length);
        const isPercent = /^\s*%/.test(after);

        results.push({
            raw,
            value: parseGermanNumber(raw),
            isPercent,
        });
    }

    return results;
}

/** Recursively collects every numeric value in a JSON structure. */
function collectJsonNumbers(value: unknown, out: number[]): void {
    if (typeof value === 'number' && Number.isFinite(value)) {
        out.push(value);

        return;
    }

    if (Array.isArray(value)) {
        for (const item of value) {
            collectJsonNumbers(item, out);
        }

        return;
    }

    if (value !== null && typeof value === 'object') {
        for (const item of Object.values(value)) {
            collectJsonNumbers(item, out);
        }
    }
}

/**
 * Returns the numbers in `text` (as written) that do not occur in any of the
 * tool results. Percentages allow a tolerance of ±0.05; all other numbers
 * must match exactly.
 */
export function findUnverifiedNumbers(text: string, toolResults: unknown[]): string[] {
    const allowed: number[] = [];

    for (const result of toolResults) {
        collectJsonNumbers(result, allowed);
    }

    const unverified: string[] = [];

    for (const found of findNumbers(text)) {
        const tolerance = found.isPercent ? 0.05 : 0;
        const matches = allowed.some((n) => Math.abs(n - found.value) <= tolerance);

        if (!matches) {
            unverified.push(found.isPercent ? `${found.raw} %` : found.raw);
        }
    }

    return unverified;
}

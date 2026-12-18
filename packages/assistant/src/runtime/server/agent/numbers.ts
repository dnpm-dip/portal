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
 * A number with k decimals is verified when a tool value rounds to it at k decimals; percentages
 * may also be rounded to whole numbers. Other integers must match exactly. Numbers in the user's
 * question and digit runs inside tool-result strings count as verified.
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
    // Same-length masks keep positions aligned with the original text (needed for the `%` look-ahead).
    const blank = (m: string) => ' '.repeat(m.length);

    return text
        // HGVS notation: p.(Gly12Cys), c.35G>T
        .replace(/[cp]\.\([^)]*\)/g, blank)
        .replace(/[cp]\.\d+[A-Za-z]>[A-Za-z]/g, blank)
        // Prefixed catalogs: HP:0001166, HGNC:6407, ORPHA:558
        .replace(/[A-Za-z]+:\d[\w.]*/g, blank)
        // Slash codes: 8140/3
        .replace(/\d+\/\d+/g, blank)
        // Hyphenated names with digits: ICD-10-GM, ICD-O-3
        .replace(/[A-Za-z]+(?:-[A-Za-z0-9]+)+/g, blank)
        // Letter-prefixed codes: C34, C34.1, I129606, G12C
        .replace(/[A-Za-z]+\d+(?:\.\d+)*[A-Za-z]*/g, blank)
        // Query handles: q1, q2
        .replace(/\bq\d+\b/g, blank);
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

/**
 * Recursively collects every numeric value in a JSON structure, and the digit runs inside its strings
 * (age bins such as `35-40`, labels such as `35–40 Jahre`, and the user's own question).
 */
function collectJsonNumbers(value: unknown, out: number[]): void {
    if (typeof value === 'number' && Number.isFinite(value)) {
        out.push(value);

        return;
    }

    if (typeof value === 'string') {
        for (const m of value.matchAll(/\d+(?:[.,]\d+)?/g)) {
            out.push(Number.parseFloat(m[0].replace(',', '.')));
            out.push(Number.parseFloat(m[0].replace(/[.,]/g, '')));
        }

        for (const found of findNumbers(value)) {
            out.push(found.value);
        }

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
 * tool results (rounding rule: see the file header).
 */
export function findUnverifiedNumbers(text: string, toolResults: unknown[]): string[] {
    const allowed: number[] = [];

    for (const result of toolResults) {
        collectJsonNumbers(result, allowed);
    }

    const unverified: string[] = [];

    for (const found of findNumbers(text)) {
        // A number written with k decimals is verified when a tool value rounds to it at k decimals.
        // Integers must match exactly, except percentages, which may be rounded to whole numbers.
        const decimals = found.raw.includes(',') ? found.raw.split(',')[1]?.length ?? 0 : 0;
        const tolerance = decimals > 0 || found.isPercent ? 0.5 * 10 ** -decimals + 1e-9 : 0;
        const matches = allowed.some((n) => Math.abs(n - found.value) <= tolerance);

        if (!matches) {
            unverified.push(found.raw);
        }
    }

    return unverified;
}

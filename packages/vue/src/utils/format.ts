/**
 * German display for ISO dates (`2026-01-18` → `18.01.2026`, `2016-12` → `12.2016`).
 * Values that are not ISO dates are returned unchanged.
 */
export function formatDate(value?: string | null): string {
    if (!value) {
        return '';
    }

    const match = /^(\d{4})-(\d{2})(?:-(\d{2}))?(?:T.*)?$/.exec(value);

    if (!match) {
        return value;
    }

    const [, year, month, day] = match;

    return day ? `${day}.${month}.${year}` : `${month}.${year}`;
}

/** `{ start, end }` → `18.01.2026 – 03.02.2026`; an open period shows only its start (`seit 18.01.2026`). */
export function formatPeriod(period?: { start?: string, end?: string } | null): string {
    if (!period?.start) {
        return period?.end ? `bis ${formatDate(period.end)}` : '';
    }

    return period.end ? `${formatDate(period.start)} – ${formatDate(period.end)}` : `seit ${formatDate(period.start)}`;
}

const AGE_UNITS: Record<string, [string, string]> = {
    years: ['Jahr', 'Jahre'],
    year: ['Jahr', 'Jahre'],
    a: ['Jahr', 'Jahre'],
    months: ['Monat', 'Monate'],
    month: ['Monat', 'Monate'],
    mo: ['Monat', 'Monate'],
    weeks: ['Woche', 'Wochen'],
    week: ['Woche', 'Wochen'],
    wk: ['Woche', 'Wochen'],
    days: ['Tag', 'Tage'],
    day: ['Tag', 'Tage'],
    d: ['Tag', 'Tage'],
};

/** Age with a German unit: `{ value: 77, unit: 'Years' }` → `77 Jahre`. Unknown units are kept. */
export function formatAge(age?: { value: number, unit?: string } | null): string {
    if (!age) {
        return '';
    }

    const value = Number.isSafeInteger(age.value) ? String(age.value) : age.value.toLocaleString('de-DE', { maximumFractionDigits: 1 });
    const unit = age.unit ? AGE_UNITS[age.unit.toLowerCase()] : undefined;

    if (!unit) {
        return age.unit ? `${value} ${age.unit}` : value;
    }

    return `${value} ${age.value === 1 ? unit[0] : unit[1]}`;
}

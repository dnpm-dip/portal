import type { ProfileOverrides } from './types';

/** Merge explicit overrides with preset defaults, including per-key maps.
 * SAME_DIAGNOSIS's patient-dependent MUST defaults are supplied by the backend.
 */
export function effectiveProfile<T extends object>(preset: T, overrides: ProfileOverrides<T>): T {
    const result = { ...preset };

    for (const key of Object.keys(overrides) as (keyof T)[]) {
        const value = overrides[key];

        if (typeof value !== 'undefined') {
            const previous = preset[key];

            if (value !== null && typeof value === 'object' && !Array.isArray(value) &&
                previous !== null && typeof previous === 'object' && !Array.isArray(previous)) {
                result[key] = { ...previous, ...value };
            } else {
                result[key] = value as T[keyof T];
            }
        }
    }

    return result;
}

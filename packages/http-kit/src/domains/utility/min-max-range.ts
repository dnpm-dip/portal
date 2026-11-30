import { isObject } from '@dnpm-dip/kit';
import type { MinMaxRange } from './types';

export function isMinMaxRange(input: unknown): input is MinMaxRange {
    return isObject(input) &&
        typeof input.min === 'number' &&
        typeof input.max === 'number';
}

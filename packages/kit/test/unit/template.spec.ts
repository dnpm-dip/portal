import { describe, expect, it } from 'vitest';
import { template } from '../../src';

describe('template', () => {
    it('should replace known placeholders', () => {
        expect(template('Seite {{page}} von {{total}}', { page: 2, total: 5 })).toBe('Seite 2 von 5');
    });

    it('should keep unknown placeholders', () => {
        expect(template('{{a}} {{b}}', { a: 'x' })).toBe('x {{b}}');
    });

    it('should stay linear on unterminated placeholders', () => {
        const input = '{{'.repeat(50_000);
        const start = performance.now();

        expect(template(input, {})).toBe(input);
        expect(performance.now() - start).toBeLessThan(500);
    });
});

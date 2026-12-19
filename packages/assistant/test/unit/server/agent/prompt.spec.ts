// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { buildSystemPrompt } from '../../../../src/runtime/server/agent/prompt';

describe('buildSystemPrompt', () => {
    it('tells the model to take the share of the total from the percent value', () => {
        const prompt = buildSystemPrompt('mtb', { queries: {}, nextHandle: 1 });

        expect(prompt).toMatch(/share of the total, use the `percent` value of the run_query result/);
        expect(prompt).toMatch(/Never compute a share/);
    });

    it('keeps research mode free of single patients and gives care mode its own rules and known patients', () => {
        const state = {
            queries: {},
            nextHandle: 1,
            patients: {
                p1: {
                    handle: 'p1',
                    id: 'secret-pseudonym',
                    shortId: '2DZWYQ',
                },
            },
        };
        const research = buildSystemPrompt('mtb', state);
        const care = buildSystemPrompt('mtb', state, 'care');

        expect(research).toMatch(/never answer questions about\s+single patients/);
        expect(research).not.toContain('2DZWYQ');
        expect(care).toContain('care mode (Versorgung)');
        expect(care).toContain('Resolve every patient with find_patient first');
        expect(care).toContain('- p1: 2DZWYQ');
        expect(care).not.toContain('secret-pseudonym');
        expect(care).not.toMatch(/never answer questions about\s+single patients/);
    });
});

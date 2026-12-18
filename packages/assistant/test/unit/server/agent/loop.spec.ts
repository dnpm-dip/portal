// @vitest-environment node
import { 
    describe, 
    expect, 
    it, 
    vi, 
} from 'vitest';
import { z } from 'zod';
import { runTurn } from '../../../../src/runtime/server/agent/loop';
import { ToolError } from '../../../../src/runtime/server/errors';
import { createFakeProvider } from '../../../../src/runtime/server/providers/fake';
import type { IConversation } from '../../../../src/runtime/server/agent/types';
import type {
    IAssistantConfig,
    IAssistantUser,
    IDipClient,
    ITool,
    IToolContext,
} from '../../../../src/runtime/server/types';
import type { AssistantEvent } from '../../../../src/runtime/shared/types';

function config(overrides: Partial<IAssistantConfig> = {}): IAssistantConfig {
    return {
        enabled: true,
        profile: 'demo',
        provider: 'fake',
        model: 'fake',
        effort: 'medium',
        endpoint: '',
        apiKey: '',
        allowedHosts: [],
        codexBin: 'codex',
        codexHome: '',
        auditFile: '',
        maxSteps: 8,
        stepTimeoutMs: 90_000,
        dipTimeoutMs: 30_000,
        rateLimitPerMinute: 10,
        apiUrl: 'http://api/',
        authupUrl: 'http://authup/',
        ...overrides,
    };
}

const user: IAssistantUser = {
    id: 'user-1', 
    name: 'Test', 
    permissions: ['mtb_query_submit'], 
};

const dip: IDipClient = {
    get: async () => ({}),
    post: async () => ({}),
    put: async () => ({}),
    delete: async () => ({}),
};

function conversation(overrides: Partial<IConversation> = {}): IConversation {
    return {
        id: 'conv-1',
        userId: 'user-1',
        messages: [],
        state: { queries: {}, nextHandle: 1 },
        turns: 0,
        updatedAt: Date.now(),
        running: true,
        ...overrides,
    };
}

/** A fake tool that counts patients for a code. */
function countTool(result: unknown = { count: 42 }): ITool {
    return {
        name: 'count_patients',
        description: 'Counts patients for a code.',
        label: 'Patienten zählen',
        schema: z.object({ code: z.string() }),
        run: async (_ctx: IToolContext, args: { code: string }) => ({ ...result as object, code: args.code }),
        summarize: (r) => `${(r as { count: number }).count} Treffer`,
    };
}

function collectEvents(): { events: AssistantEvent[]; emit: (e: AssistantEvent) => void } {
    const events: AssistantEvent[] = [];

    return {
        events,
        emit: (e) => {
            events.push(e);
        },
    };
}

describe('runTurn', () => {
    it('answers after two tool steps, with events in the right order', async () => {
        const provider = createFakeProvider([
            {
                type: 'tool_calls',
                calls: [{
                    id: 'c1', 
                    name: 'count_patients', 
                    arguments: { code: 'C34' }, 
                }], 
            },
            {
                type: 'tool_calls',
                calls: [{
                    id: 'c2', 
                    name: 'count_patients', 
                    arguments: { code: 'C34.1' }, 
                }], 
            },
            { type: 'answer', text: 'Es gibt 42 Patienten mit C34.' },
        ]);
        const { events, emit } = collectEvents();
        const conv = conversation();

        await runTurn({
            config: config(),
            provider,
            tools: [countTool({ count: 42 })],
            user,
            useCase: 'mtb',
            conversation: conv,
            message: 'Wie viele Patienten mit C34?',
            emit,
            signal: new AbortController().signal,
            dip,
        });

        const types = events.map((e) => e.type);

        // step(running), step(ok), step(running), step(ok), answer, done
        expect(types).toEqual(['step', 'step', 'step', 'step', 'answer', 'done']);

        const steps = events.filter((e) => e.type === 'step');

        expect(steps[0]).toMatchObject({ step: { id: 'c1', status: 'running' } });
        expect(steps[1]).toMatchObject({
            step: {
                id: 'c1', 
                status: 'ok', 
                summary: '42 Treffer', 
            }, 
        });
        expect(steps[2]).toMatchObject({ step: { id: 'c2', status: 'running' } });
        expect(steps[3]).toMatchObject({ step: { id: 'c2', status: 'ok' } });

        const answer = events.find((e) => e.type === 'answer');

        expect(answer).toMatchObject({
            type: 'answer', 
            text: 'Es gibt 42 Patienten mit C34.', 
            turn: 1, 
            unverifiedNumbers: [], 
        });

        const done = events.find((e) => e.type === 'done');

        expect(done).toMatchObject({
            type: 'done', 
            model: 'fake', 
            steps: 3, 
        });
        expect(conv.turns).toBe(1);
        expect(conv.messages).toHaveLength(2);
        expect(conv.messages[0]).toEqual({ role: 'user', content: 'Wie viele Patienten mit C34?' });
        expect(conv.messages[1]?.role).toBe('assistant');
    });

    it('invalid arguments produce an error result, then the model recovers', async () => {
        const provider = createFakeProvider([
            // First call has wrong arguments (missing 'code').
            {
                type: 'tool_calls',
                calls: [{
                    id: 'c1', 
                    name: 'count_patients', 
                    arguments: { wrong: true }, 
                }], 
            },
            { type: 'answer', text: 'Entschuldigung, das hat nicht funktioniert.' },
        ]);
        const { events, emit } = collectEvents();

        await runTurn({
            config: config(),
            provider,
            tools: [countTool()],
            user,
            useCase: 'mtb',
            conversation: conversation(),
            message: 'Frage',
            emit,
            signal: new AbortController().signal,
            dip,
        });

        const steps = events.filter((e) => e.type === 'step');

        expect(steps[0]).toMatchObject({ step: { status: 'running' } });
        expect(steps[1]).toMatchObject({ step: { status: 'error' } });

        // The model saw the error and recovered with an answer.
        expect(events.some((e) => e.type === 'answer')).toBe(true);
        expect(events.some((e) => e.type === 'done')).toBe(true);
    });

    it('an unknown tool yields an error result', async () => {
        const provider = createFakeProvider([
            {
                type: 'tool_calls',
                calls: [{
                    id: 'c1', 
                    name: 'nonexistent_tool', 
                    arguments: {}, 
                }], 
            },
            { type: 'answer', text: 'Das Werkzeug existiert nicht.' },
        ]);
        const { events, emit } = collectEvents();

        await runTurn({
            config: config(),
            provider,
            tools: [countTool()],
            user,
            useCase: 'mtb',
            conversation: conversation(),
            message: 'Frage',
            emit,
            signal: new AbortController().signal,
            dip,
        });

        const steps = events.filter((e) => e.type === 'step');

        expect(steps[1]).toMatchObject({ step: { status: 'error', summary: expect.stringContaining('Unknown tool') } });
    });

    it('a ToolError becomes an error result with its message', async () => {
        const throwingTool: ITool = {
            name: 'count_patients',
            description: 'Counts.',
            label: 'Zählen',
            schema: z.object({ code: z.string() }),
            run: async () => {
                throw new ToolError('Code C99 is not in the catalog.');
            },
        };
        const provider = createFakeProvider([
            {
                type: 'tool_calls',
                calls: [{
                    id: 'c1', 
                    name: 'count_patients', 
                    arguments: { code: 'C99' }, 
                }], 
            },
            { type: 'answer', text: 'Der Code ist unbekannt.' },
        ]);
        const { events, emit } = collectEvents();

        await runTurn({
            config: config(),
            provider,
            tools: [throwingTool],
            user,
            useCase: 'mtb',
            conversation: conversation(),
            message: 'Frage',
            emit,
            signal: new AbortController().signal,
            dip,
        });

        const steps = events.filter((e) => e.type === 'step');

        expect(steps[1]).toMatchObject({ step: { status: 'error', summary: 'Code C99 is not in the catalog.' } });
    });

    it('an unexpected tool error becomes "internal error" and is logged', async () => {
        const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
        const throwingTool: ITool = {
            name: 'count_patients',
            description: 'Counts.',
            label: 'Zählen',
            schema: z.object({ code: z.string() }),
            run: async () => {
                throw new Error('database exploded');
            },
        };
        const provider = createFakeProvider([
            {
                type: 'tool_calls',
                calls: [{
                    id: 'c1', 
                    name: 'count_patients', 
                    arguments: { code: 'C34' }, 
                }], 
            },
            { type: 'answer', text: 'Fehler.' },
        ]);
        const { events, emit } = collectEvents();

        await runTurn({
            config: config(),
            provider,
            tools: [throwingTool],
            user,
            useCase: 'mtb',
            conversation: conversation(),
            message: 'Frage',
            emit,
            signal: new AbortController().signal,
            dip,
        });

        const steps = events.filter((e) => e.type === 'step');

        expect(steps[1]).toMatchObject({ step: { status: 'error', summary: 'internal error' } });
        expect(consoleSpy).toHaveBeenCalled();

        consoleSpy.mockRestore();
    });

    it('emits step_limit when the step limit is reached', async () => {
        const provider = createFakeProvider([
            {
                type: 'tool_calls',
                calls: [{
                    id: 'c1', 
                    name: 'count_patients', 
                    arguments: { code: 'C34' }, 
                }], 
            },
        ]);
        const { events, emit } = collectEvents();

        await runTurn({
            config: config({ maxSteps: 2 }),
            provider,
            tools: [countTool()],
            user,
            useCase: 'mtb',
            conversation: conversation(),
            message: 'Frage',
            emit,
            signal: new AbortController().signal,
            dip,
        });

        const error = events.find((e) => e.type === 'error');

        expect(error).toMatchObject({ type: 'error', code: 'step_limit' });

        const done = events.find((e) => e.type === 'done');

        expect(done).toBeDefined();
        expect(events.at(-1)?.type).toBe('done');
    });

    it('stops when the signal is aborted', async () => {
        const abortController = new AbortController();
        const provider = {
            id: 'fake',
            next: async () => {
                // Simulate a slow model call; abort while waiting.
                setTimeout(() => abortController.abort(), 10);
                await new Promise((resolve) => {
                    setTimeout(resolve, 50);
                });

                return { type: 'answer' as const, text: 'Should not reach here.' };
            },
        };
        const { events, emit } = collectEvents();

        await runTurn({
            config: config(),
            provider,
            tools: [countTool()],
            user,
            useCase: 'mtb',
            conversation: conversation(),
            message: 'Frage',
            emit,
            signal: abortController.signal,
            dip,
        });

        // The turn ends with done, without an answer.
        expect(events.at(-1)?.type).toBe('done');
        expect(events.some((e) => e.type === 'answer')).toBe(false);
    });

    it('flags unverified numbers in the answer', async () => {
        const provider = createFakeProvider([
            {
                type: 'tool_calls',
                calls: [{
                    id: 'c1', 
                    name: 'count_patients', 
                    arguments: { code: 'C34' }, 
                }], 
            },
            { type: 'answer', text: 'Es gibt 42 Patienten, also 999 insgesamt.' },
        ]);
        const { events, emit } = collectEvents();

        await runTurn({
            config: config(),
            provider,
            tools: [countTool({ count: 42 })],
            user,
            useCase: 'mtb',
            conversation: conversation(),
            message: 'Frage',
            emit,
            signal: new AbortController().signal,
            dip,
        });

        const answer = events.find((e) => e.type === 'answer');

        expect(answer).toMatchObject({
            type: 'answer',
            unverifiedNumbers: ['999'],
        });
    });

    it('reduces earlier turns to question and answer in the conversation', async () => {
        const conv = conversation();
        const provider = createFakeProvider([
            {
                type: 'tool_calls',
                calls: [{
                    id: 'c1', 
                    name: 'count_patients', 
                    arguments: { code: 'C34' }, 
                }], 
            },
            { type: 'answer', text: 'Erste Antwort: 42.' },
        ]);
        const { emit } = collectEvents();

        await runTurn({
            config: config(),
            provider,
            tools: [countTool({ count: 42 })],
            user,
            useCase: 'mtb',
            conversation: conv,
            message: 'Erste Frage',
            emit,
            signal: new AbortController().signal,
            dip,
        });

        // After turn 1: only user + assistant, no tool_calls or tool_result.
        expect(conv.messages).toHaveLength(2);
        expect(conv.messages.every((m) => m.role === 'user' || m.role === 'assistant')).toBe(true);

        // Turn 2.
        const provider2 = createFakeProvider([
            { type: 'answer', text: 'Zweite Antwort.' },
        ]);

        await runTurn({
            config: config(),
            provider: provider2,
            tools: [countTool()],
            user,
            useCase: 'mtb',
            conversation: conv,
            message: 'Zweite Frage',
            emit,
            signal: new AbortController().signal,
            dip,
        });

        expect(conv.messages).toHaveLength(4);
        expect(conv.messages.every((m) => m.role === 'user' || m.role === 'assistant')).toBe(true);
        expect(conv.turns).toBe(2);
    });

    it('lists known queries in the system prompt', async () => {
        let capturedSystem = '';
        const conv = conversation({
            state: {
                queries: {
                    q1: {
                        handle: 'q1',
                        useCase: 'mtb',
                        criteria: { statement: 'Patienten mit C34' },
                        queryId: 'abc-123',
                        count: 312,
                        updatedAt: Date.now(),
                    },
                },
                nextHandle: 2,
            },
        });
        const provider = createFakeProvider([
            (req) => {
                capturedSystem = req.system;

                return { type: 'answer', text: 'Siehe q1.' };
            },
        ]);
        const { emit } = collectEvents();

        await runTurn({
            config: config(),
            provider,
            tools: [countTool()],
            user,
            useCase: 'mtb',
            conversation: conv,
            message: 'Frage',
            emit,
            signal: new AbortController().signal,
            dip,
        });

        expect(capturedSystem).toContain('MTB');
        expect(capturedSystem).toContain('q1');
        expect(capturedSystem).toContain('312');
    });

    it('retries once on invalid_output, then fails with internal', async () => {
        const { ModelError } = await import('../../../../src/runtime/server/errors');
        let callCount = 0;
        const provider = {
            id: 'fake',
            next: async () => {
                callCount++;

                throw new ModelError('invalid_output', 'bad output');
            },
        };
        const { events, emit } = collectEvents();

        await runTurn({
            config: config(),
            provider,
            tools: [],
            user,
            useCase: 'mtb',
            conversation: conversation(),
            message: 'Frage',
            emit,
            signal: new AbortController().signal,
            dip,
        });

        // One retry + the original call = 2 attempts, then internal error.
        expect(callCount).toBe(2);

        const error = events.find((e) => e.type === 'error');

        expect(error).toMatchObject({ type: 'error', code: 'internal' });
        expect(events.at(-1)?.type).toBe('done');
    });

    it('maps model timeout to model_timeout error', async () => {
        const { ModelError } = await import('../../../../src/runtime/server/errors');
        const provider = {
            id: 'fake',
            next: async () => {
                throw new ModelError('timeout', 'too slow');
            },
        };
        const { events, emit } = collectEvents();

        await runTurn({
            config: config(),
            provider,
            tools: [],
            user,
            useCase: 'mtb',
            conversation: conversation(),
            message: 'Frage',
            emit,
            signal: new AbortController().signal,
            dip,
        });

        const error = events.find((e) => e.type === 'error');

        expect(error).toMatchObject({ type: 'error', code: 'model_timeout' });
        expect(events.at(-1)?.type).toBe('done');
    });

    it('maps model auth/network/rate_limit/config to model_unavailable', async () => {
        const { ModelError } = await import('../../../../src/runtime/server/errors');

        for (const kind of ['auth', 'rate_limit', 'network', 'config'] as const) {
            const provider = {
                id: 'fake',
                next: async () => {
                    throw new ModelError(kind, 'problem');
                },
            };
            const { events, emit } = collectEvents();

            await runTurn({
                config: config(),
                provider,
                tools: [],
                user,
                useCase: 'mtb',
                conversation: conversation(),
                message: 'Frage',
                emit,
                signal: new AbortController().signal,
                dip,
            });

            const error = events.find((e) => e.type === 'error');

            expect(error).toMatchObject({ type: 'error', code: 'model_unavailable' });
        }
    });

    it('emits and records at most 4 tool calls per step', async () => {
        let recordedCalls = 0;
        const provider = createFakeProvider([
            {
                type: 'tool_calls',
                calls: Array.from({ length: 6 }, (_, i) => ({
                    id: `c${i}`,
                    name: 'count_patients',
                    arguments: { code: `C${i}` },
                })),
            },
            (req) => {
                const recorded = req.messages.find((m) => m.role === 'tool_calls');

                recordedCalls = recorded?.role === 'tool_calls' ? recorded.calls.length : -1;

                return { type: 'answer', text: 'Fertig.' };
            },
        ]);
        const { events, emit } = collectEvents();

        await runTurn({
            config: config(),
            provider,
            tools: [countTool()],
            user,
            useCase: 'mtb',
            conversation: conversation(),
            message: 'Frage',
            emit,
            signal: new AbortController().signal,
            dip,
        });

        const runningSteps = events.filter((e) => e.type === 'step' && e.step.status === 'running');

        expect(runningSteps).toHaveLength(4);
        expect(recordedCalls).toBe(4);
    });

    it('cuts tool result content to 8 KB', async () => {
        const bigResult = { data: 'x'.repeat(10_000) };
        const bigTool: ITool = {
            name: 'count_patients',
            description: 'Counts.',
            label: 'Zählen',
            schema: z.object({ code: z.string() }),
            run: async () => bigResult,
        };
        let capturedContent = '';
        const provider = createFakeProvider([
            {
                type: 'tool_calls',
                calls: [{
                    id: 'c1', 
                    name: 'count_patients', 
                    arguments: { code: 'C34' }, 
                }], 
            },
            (req) => {
                const toolResult = req.messages.find((m) => m.role === 'tool_result');

                if (toolResult?.role === 'tool_result') {
                    capturedContent = toolResult.content;
                }

                return { type: 'answer', text: 'ok' };
            },
        ]);
        const { emit } = collectEvents();

        await runTurn({
            config: config(),
            provider,
            tools: [bigTool],
            user,
            useCase: 'mtb',
            conversation: conversation(),
            message: 'Frage',
            emit,
            signal: new AbortController().signal,
            dip,
        });

        expect(capturedContent.length).toBeLessThanOrEqual(8192);
    });
});

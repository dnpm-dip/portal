// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { ModelError } from '../../../../src/runtime/server/errors';
import { createOpenAIProvider } from '../../../../src/runtime/server/providers/openai';
import type { IAssistantConfig, IModelRequest } from '../../../../src/runtime/server/types';

function config(overrides: Partial<IAssistantConfig> = {}): IAssistantConfig {
    return {
        enabled: true,
        profile: 'demo',
        provider: 'openai',
        model: 'openai/gpt-oss-120b',
        effort: 'medium',
        endpoint: 'https://models.example.org/v1/',
        apiKey: 'test-key',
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

const request: IModelRequest = {
    system: 'You are helpful.',
    messages: [{ role: 'user', content: 'How many patients?' }],
    tools: [
        {
            name: 'lookup_code',
            description: 'Looks up a code.',
            parameters: { type: 'object', properties: { code: { type: 'string' } } },
        },
    ],
};

function fakeFetch(status: number, body: unknown) {
    const calls: { url: string; init?: RequestInit }[] = [];
    const fn = (async (url: URL | string, init?: RequestInit) => {
        calls.push({ url: String(url), init });

        return new Response(typeof body === 'string' ? body : JSON.stringify(body), { status });
    }) as typeof fetch;

    return { fn, calls };
}

describe('createOpenAIProvider', () => {
    it('posts to {endpoint}chat/completions with the bearer key', async () => {
        const { fn, calls } = fakeFetch(200, {
            choices: [{ message: { content: 'Hello' } }],
            usage: { prompt_tokens: 10, completion_tokens: 5 },
        });
        const provider = createOpenAIProvider(config(), fn);
        const decision = await provider.next(request);

        expect(decision.type).toBe('answer');

        if (decision.type === 'answer') {
            expect(decision.text).toBe('Hello');
            expect(decision.usage).toEqual({ inputTokens: 10, outputTokens: 5 });
        }

        expect(calls[0]?.url).toBe('https://models.example.org/v1/chat/completions');
        expect((calls[0]?.init?.headers as Record<string, string>).authorization).toBe('Bearer test-key');

        const body = JSON.parse(calls[0]?.init?.body as string);

        expect(body.model).toBe('openai/gpt-oss-120b');
        expect(body.tool_choice).toBe('auto');
        expect(body.tools).toHaveLength(1);
        expect(body.tools[0].type).toBe('function');
        expect(body.tools[0].function.name).toBe('lookup_code');
    });

    it('maps tool_calls from the response', async () => {
        const { fn } = fakeFetch(200, {
            choices: [{
                message: {
                    tool_calls: [
                        { id: 'call_1', function: { name: 'lookup_code', arguments: '{"code":"C34"}' } },
                    ],
                },
            }],
        });
        const provider = createOpenAIProvider(config(), fn);
        const decision = await provider.next(request);

        expect(decision.type).toBe('tool_calls');

        if (!(decision.type === 'tool_calls')) {
            return;
        }

        expect(decision.calls).toHaveLength(1);
        expect(decision.calls[0]?.name).toBe('lookup_code');
        expect(decision.calls[0]?.arguments).toEqual({ code: 'C34' });
        expect(decision.calls[0]?.id).toMatch(/^call_[0-9a-f]{8}_0$/);
    });

    it('maps non-JSON arguments to { __invalid }', async () => {
        const { fn } = fakeFetch(200, {
            choices: [{
                message: {
                    tool_calls: [
                        { id: 'call_1', function: { name: 'lookup_code', arguments: 'not json' } },
                    ],
                },
            }],
        });
        const provider = createOpenAIProvider(config(), fn);
        const decision = await provider.next(request);

        expect(decision.type).toBe('tool_calls');

        if (decision.type === 'tool_calls') {
            expect(decision.calls[0]?.arguments).toEqual({ __invalid: 'not json' });
        }
    });

    it('maps earlier tool_calls and tool_result messages', async () => {
        const { fn, calls } = fakeFetch(200, { choices: [{ message: { content: 'done' } }] });
        const provider = createOpenAIProvider(config(), fn);

        await provider.next({
            ...request,
            messages: [
                { role: 'user', content: 'question' },
                {
                    role: 'tool_calls',
                    calls: [{
                        id: 'c1', 
                        name: 'lookup_code', 
                        arguments: { code: 'C34' }, 
                    }], 
                },
                {
                    role: 'tool_result', 
                    callId: 'c1', 
                    name: 'lookup_code', 
                    content: '{"count":42}', 
                },
            ],
        });

        const body = JSON.parse(calls[0]?.init?.body as string);
        const roles = body.messages.map((m: { role: string }) => m.role);

        expect(roles).toEqual(['system', 'user', 'assistant', 'tool']);
        expect(body.messages[2].tool_calls[0].function.name).toBe('lookup_code');
        expect(body.messages[3].tool_call_id).toBe('c1');
        expect(body.messages[3].content).toBe('{"count":42}');
    });

    it('throws auth on 401', async () => {
        const { fn } = fakeFetch(401, 'unauthorized');
        const provider = createOpenAIProvider(config(), fn);

        await expect(provider.next(request)).rejects.toMatchObject({ kind: 'auth' });
        await expect(provider.next(request)).rejects.toBeInstanceOf(ModelError);
    });

    it('throws auth on 403', async () => {
        const { fn } = fakeFetch(403, 'forbidden');
        const provider = createOpenAIProvider(config(), fn);

        await expect(provider.next(request)).rejects.toMatchObject({ kind: 'auth' });
    });

    it('throws rate_limit on 429', async () => {
        const { fn } = fakeFetch(429, 'slow down');
        const provider = createOpenAIProvider(config(), fn);

        await expect(provider.next(request)).rejects.toMatchObject({ kind: 'rate_limit' });
    });

    it('throws network on 5xx', async () => {
        const { fn } = fakeFetch(500, 'server error');
        const provider = createOpenAIProvider(config(), fn);

        await expect(provider.next(request)).rejects.toMatchObject({ kind: 'network' });
    });

    it('throws network on a fetch failure', async () => {
        const fn = (async () => {
            throw new Error('connection refused');
        }) as typeof fetch;
        const provider = createOpenAIProvider(config(), fn);

        await expect(provider.next(request)).rejects.toMatchObject({ kind: 'network' });
    });

    it('refuses to send when the config has problems', async () => {
        const { fn, calls } = fakeFetch(200, {});
        const badConfig = config({ apiUrl: '', authupUrl: '' });
        const provider = createOpenAIProvider(badConfig, fn);

        await expect(provider.next(request)).rejects.toMatchObject({ kind: 'config' });
        expect(calls).toHaveLength(0);
    });

    it('throws invalid_output when the response has neither tool_calls nor content', async () => {
        const { fn } = fakeFetch(200, { choices: [{ message: {} }] });
        const provider = createOpenAIProvider(config(), fn);

        await expect(provider.next(request)).rejects.toMatchObject({ kind: 'invalid_output' });
    });
});

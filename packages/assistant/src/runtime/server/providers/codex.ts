import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { 
    mkdir, 
    mkdtemp, 
    rm, 
    writeFile, 
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ModelError } from '../errors';
import type {
    IAssistantConfig,
    IModelProvider,
    IModelRequest,
    IModelUsage,
    IToolCall,
    ModelDecision,
    ModelMessage,
} from '../types';

/**
 * Lock-down arguments verified in docs/codex-adapter.md §1: no shell, no file reads,
 * no network tools, no subagents, no user config or rules, ephemeral session.
 */
const LOCK_ARGS = [
    '-s', 
    'read-only', 
    '--skip-git-repo-check', 
    '--ephemeral', 
    '--ignore-user-config', 
    '--ignore-rules',
    '--color', 
    'never', 
    '--json', 
    '-c', 
    'approval_policy=never',
    '--disable', 
    'shell_tool', 
    '--disable', 
    'sleep_tool', 
    '--disable', 
    'view_image',
    '--disable', 
    'apps', 
    '--disable', 
    'plugins', 
    '--disable', 
    'memories', 
    '--disable', 
    'image_generation',
    '--disable', 
    'browser_use', 
    '--disable', 
    'computer_use', 
    '--disable', 
    'goals',
    '--disable', 
    'unbounded_connection_retries', 
    '--no-subagents',
    '-c', 
    'web_search=disabled', 
    '-c', 
    'tools.experimental_request_user_input.enabled=false',
    '-c', 
    'include_permissions_instructions=false', 
    '-c', 
    'include_environment_context=false',
    '-c', 
    'skills.include_instructions=false',
];

/** Cap on stdout plus stderr; real runs write a few KB. */
const MAX_OUTPUT_LENGTH = 1024 * 1024;

/**
 * Strict output schema (docs/codex-adapter.md §3): every property required,
 * `additionalProperties: false` on every object, no `oneOf`/`anyOf`.
 * Tool arguments travel as a JSON-encoded string because a free-form object
 * is rejected by the API's strict mode.
 */
const OUTPUT_SCHEMA = {
    type: 'object',
    properties: {
        kind: { type: 'string', enum: ['tool_calls', 'answer'] },
        calls: {
            type: 'array',
            items: {
                type: 'object',
                properties: {
                    name: { type: 'string' },
                    arguments: { type: 'string', description: 'JSON-encoded argument object for the tool' },
                },
                required: ['name', 'arguments'],
                additionalProperties: false,
            },
        },
        text: { type: 'string' },
    },
    required: ['kind', 'calls', 'text'],
    additionalProperties: false,
};

interface ICodexEvent {
    type: string;
    item?: {
        id?: string;
        type?: string;
        text?: string;
        phase?: string;
        message?: string;
        severity?: string;
        tool?: string;
    };
    usage?: {
        input_tokens?: number;
        output_tokens?: number;
        reasoning_output_tokens?: number;
    };
    error?: { message?: string };
    message?: string;
}

/** Renders the message transcript that goes to the CLI's stdin. */
function renderTranscript(messages: ModelMessage[]): string {
    const lines: string[] = ['Conversation so far:'];

    for (const message of messages) {
        switch (message.role) {
            case 'user':
                lines.push(`USER: ${message.content}`);

                break;
            case 'assistant':
                lines.push(`ASSISTANT: ${message.content}`);

                break;
            case 'tool_calls':
                for (const call of message.calls) {
                    lines.push(`TOOL_CALL ${call.name} ${JSON.stringify(call.arguments)}`);
                }

                break;
            case 'tool_result':
                lines.push(`TOOL_RESULT ${message.name} ${message.content}`);

                break;
        }
    }

    lines.push('Decide the next step.');

    return lines.join('\n');
}

/** Builds the instructions file: the system prompt plus the tool catalogue. */
function buildInstructions(system: string, tools: IModelRequest['tools']): string {
    const catalogue = tools
        .map((tool) => {
            const schema = JSON.stringify(tool.parameters);

            return `- ${tool.name}: ${tool.description}\n  Arguments (JSON schema): ${schema}`;
        })
        .join('\n');

    return `${system}

You cannot run tools yourself. Instead you return ONE JSON object matching the response schema:
- kind="tool_calls": list the tool calls to run next in "calls" (each with "name" and "arguments" as a JSON-encoded string); set "text" to "".
- kind="answer": set "calls" to [] and write the answer for the user in "text".

Tools:
${catalogue}`;
}

/** Classifies a failure message into a ModelErrorKind (docs/codex-adapter.md §8). */
function classify(message: string): 'auth' | 'rate_limit' | 'network' | 'config' | 'unknown' {
    if (/Not logged in|access token could not be refreshed|unauthorized|\b401\b/i.test(message)) {
        return 'auth';
    }

    if (/usage limit|rate limit|quota|\b429\b/i.test(message)) {
        return 'rate_limit';
    }

    if (/Connection failed|stream disconnected|error sending request/i.test(message)) {
        return 'network';
    }

    if (/invalid_json_schema|Invalid schema|output schema file|not supported|unsupported_value/i.test(message)) {
        return 'config';
    }

    return 'unknown';
}

export function createCodexProvider(config: IAssistantConfig): IModelProvider {
    return {
        id: `codex-cli:${config.model}`,

        async next(request: IModelRequest): Promise<ModelDecision> {
            const dir = await mkdtemp(join(tmpdir(), 'dip-assistant-codex-'));
            const work = join(dir, 'work');
            const schemaPath = join(dir, 'schema.json');
            const instructionsPath = join(dir, 'instructions.md');

            try {
                await mkdir(work);
                await writeFile(schemaPath, JSON.stringify(OUTPUT_SCHEMA));
                await writeFile(instructionsPath, buildInstructions(request.system, request.tools));

                const args = [
                    'exec', 
                    ...LOCK_ARGS,
                    '-c', 
                    `model_instructions_file=${instructionsPath}`,
                    '-m', 
                    config.model,
                    '-c', 
                    `model_reasoning_effort=${config.effort}`,
                    '--output-schema', 
                    schemaPath,
                    '-',
                ];

                const env: Record<string, string> = {
                    PATH: process.env.PATH ?? '',
                    HOME: process.env.HOME ?? '',
                };

                if (config.codexHome) {
                    env.CODEX_HOME = config.codexHome;
                }

                const prompt = renderTranscript(request.messages);
                const child = spawn(config.codexBin, args, {
                    cwd: work,
                    env,
                    stdio: ['pipe', 'pipe', 'pipe'],
                });

                let stdout = '';
                let stderr = '';
                let timedOut = false;
                let aborted = false;
                let overflow = false;

                const stop = () => {
                    child.kill('SIGTERM');
                    setTimeout(() => {
                        if (child.exitCode === null && child.signalCode === null) {
                            child.kill('SIGKILL');
                        }
                    }, 3000).unref();
                };

                const collect = (append: (d: string) => void) => (d: string) => {
                    if (overflow) {
                        return;
                    }

                    if (stdout.length + stderr.length + d.length > MAX_OUTPUT_LENGTH) {
                        overflow = true;
                        stop();

                        return;
                    }

                    append(d);
                };

                child.stdout.setEncoding('utf8').on('data', collect((d) => {
                    stdout += d;
                }));
                child.stderr.setEncoding('utf8').on('data', collect((d) => {
                    stderr += d;
                }));
                // The CLI may exit before it has read the transcript (EPIPE); its exit status reports the failure.
                child.stdin.on('error', () => undefined);

                const killTimer = setTimeout(() => {
                    timedOut = true;
                    stop();
                }, config.stepTimeoutMs);

                const onAbort = () => {
                    aborted = true;
                    stop();
                };

                if (request.signal) {
                    if (request.signal.aborted) {
                        onAbort();
                    } else {
                        request.signal.addEventListener('abort', onAbort, { once: true });
                    }
                }

                child.stdin.end(prompt);

                const {
                    code, 
                    signal: exitSignal, 
                    spawnError, 
                } = await new Promise<{
                    code: number | null;
                    signal: NodeJS.Signals | null;
                    spawnError?: Error;
                }>((resolve) => {
                    child.on('error', (e) => resolve({
                        code: null, 
                        signal: null, 
                        spawnError: e, 
                    }));
                    child.on('close', (code, signal) => resolve({ code, signal }));
                });

                clearTimeout(killTimer);
                request.signal?.removeEventListener('abort', onAbort);

                if (spawnError) {
                    throw new ModelError('config', `Failed to spawn ${config.codexBin}: ${spawnError.message}`);
                }

                if (aborted) {
                    throw new ModelError('timeout', 'The request was aborted.');
                }

                if (timedOut) {
                    throw new ModelError('timeout', `Codex CLI did not finish within ${config.stepTimeoutMs} ms.`);
                }

                if (overflow) {
                    throw new ModelError('invalid_output', `Codex CLI wrote more than ${MAX_OUTPUT_LENGTH} characters.`);
                }

                const events = stdout
                    .split('\n')
                    .filter(Boolean)
                    .flatMap((line) => {
                        try {
                            return [JSON.parse(line) as ICodexEvent];
                        } catch {
                            return [];
                        }
                    });

                const failed = events.find((e) => e.type === 'turn.failed');
                const completed = events.find((e) => e.type === 'turn.completed');

                if (failed || code !== 0 || !completed) {
                    const message = failed?.error?.message ||
                        stderr.trim() ||
                        `Codex CLI exited with code ${code}${exitSignal ? `, signal ${exitSignal}` : ''}.`;

                    throw new ModelError(classify(message), message);
                }

                const messages_ = events.filter((e) => e.type === 'item.completed' && e.item?.type === 'agent_message');
                const final = messages_.find((e) => e.item?.phase === 'final_answer') ?? messages_.at(-1);

                if (!final?.item?.text) {
                    throw new ModelError('invalid_output', 'no agent_message in codex output');
                }

                const toolItems = events.filter((e) => 
                    (e.type === 'item.started' || e.type === 'item.completed') &&
                    e.item?.type !== 'agent_message' &&
                    e.item?.type !== 'error');

                if (toolItems.length > 0) {
                    console.warn(`[assistant] codex run showed ${toolItems.length} tool items despite lock-down flags`);
                }

                let value: {
                    kind: string; 
                    calls?: { name: string; arguments: string }[]; 
                    text?: string 
                };

                try {
                    value = JSON.parse(final.item.text);
                } catch {
                    throw new ModelError('invalid_output', `agent_message text is not JSON: ${final.item.text.slice(0, 200)}`);
                }

                const usage: IModelUsage | undefined = completed.usage ?
                    {
                        // output_tokens already includes reasoning_output_tokens.
                        inputTokens: completed.usage.input_tokens ?? 0,
                        outputTokens: completed.usage.output_tokens ?? 0,
                    } :
                    undefined;

                if (value.kind === 'answer') {
                    if (typeof value.text !== 'string' || value.text.trim().length === 0) {
                        throw new ModelError('invalid_output', 'kind "answer" without text');
                    }

                    return {
                        type: 'answer', 
                        text: value.text, 
                        usage, 
                    };
                }

                if (value.kind === 'tool_calls') {
                    const calls: IToolCall[] = (value.calls ?? []).map((call, index) => {
                        let args: unknown;

                        try {
                            args = JSON.parse(call.arguments);
                        } catch {
                            args = { __invalid: call.arguments };
                        }

                        return {
                            // Unique across steps: the page updates its step list by this id.
                            id: `call_${randomUUID().slice(0, 8)}_${index}`,
                            name: call.name,
                            arguments: args,
                        };
                    });

                    return {
                        type: 'tool_calls', 
                        calls, 
                        usage, 
                    };
                }

                throw new ModelError('invalid_output', `unknown kind: ${value.kind}`);
            } finally {
                await rm(dir, { recursive: true, force: true });
            }
        },
    };
}

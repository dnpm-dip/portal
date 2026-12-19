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
    ModelDecision,
} from '../types';
import {
    DECISION_SCHEMA,
    buildInstructions,
    renderTranscript,
    runCli,
    toDecision,
} from './cli';

/**
 * Lock-down arguments for `claude -p`: no built-in tools, no MCP servers, no settings files,
 * no CLAUDE.md, skills, plugins or hooks (`--safe-mode`), no slash commands, no session on disk.
 * `--bare` is not used because it ignores the subscription login.
 */
const LOCK_ARGS = [
    '-p',
    '--output-format',
    'json',
    '--tools',
    '',
    '--strict-mcp-config',
    '--setting-sources',
    '',
    '--safe-mode',
    '--disable-slash-commands',
    '--no-session-persistence',
];

/**
 * Passed through when set. USER and LOGNAME let the CLI find a keychain login on macOS;
 * CLAUDE_CODE_OAUTH_TOKEN carries a subscription token from `claude setup-token` on a server.
 * ANTHROPIC_API_KEY is deliberately not passed: the CLI would bill it instead of the subscription.
 */
const ENV_PASS = ['USER', 'LOGNAME', 'CLAUDE_CONFIG_DIR', 'CLAUDE_CODE_OAUTH_TOKEN'];

interface IClaudeResult {
    is_error?: boolean;
    subtype?: string;
    result?: string;
    structured_output?: unknown;
    usage?: {
        input_tokens?: number;
        output_tokens?: number;
        cache_read_input_tokens?: number;
        cache_creation_input_tokens?: number;
    };
}

/** Classifies a failure message into a ModelErrorKind. */
function classify(message: string): 'auth' | 'rate_limit' | 'network' | 'config' | 'unknown' {
    if (/Not logged in|\/login|Invalid API key|OAuth|authentication|unauthorized|\b401\b/i.test(message)) {
        return 'auth';
    }

    if (/usage limit|hit your limit|rate limit|quota|\b429\b/i.test(message)) {
        return 'rate_limit';
    }

    if (/Connection error|fetch failed|ECONNRESET|ETIMEDOUT|ENOTFOUND|overloaded|\b529\b/i.test(message)) {
        return 'network';
    }

    if (/unknown option|invalid model|model .*not (found|available)|Invalid schema/i.test(message)) {
        return 'config';
    }

    return 'unknown';
}

export function createClaudeProvider(config: IAssistantConfig): IModelProvider {
    return {
        id: `claude-cli:${config.model}`,

        async next(request: IModelRequest): Promise<ModelDecision> {
            const dir = await mkdtemp(join(tmpdir(), 'dip-assistant-claude-'));
            const work = join(dir, 'work');
            const instructionsPath = join(dir, 'instructions.md');

            try {
                await mkdir(work);
                await writeFile(instructionsPath, buildInstructions(request.system, request.tools));

                const args = [
                    ...LOCK_ARGS,
                    '--model',
                    config.model,
                    '--effort',
                    config.effort,
                    '--system-prompt-file',
                    instructionsPath,
                    '--json-schema',
                    JSON.stringify(DECISION_SCHEMA),
                ];

                const env: Record<string, string> = {
                    PATH: process.env.PATH ?? '',
                    HOME: process.env.HOME ?? '',
                    DISABLE_AUTOUPDATER: '1',
                    CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: '1',
                };

                for (const key of ENV_PASS) {
                    const value = process.env[key];

                    if (value) {
                        env[key] = value;
                    }
                }

                const {
                    stdout,
                    stderr,
                    code,
                    exitSignal,
                } = await runCli({
                    label: 'Claude CLI',
                    bin: config.claudeBin,
                    args,
                    cwd: work,
                    env,
                    input: renderTranscript(request.messages),
                    timeoutMs: config.stepTimeoutMs,
                    signal: request.signal,
                });

                let result: IClaudeResult | undefined;

                try {
                    result = JSON.parse(stdout) as IClaudeResult;
                } catch {
                    result = undefined;
                }

                if (!result || result.is_error || code !== 0) {
                    const message = (typeof result?.result === 'string' && result.result.trim()) ||
                        stderr.trim() ||
                        `Claude CLI exited with code ${code}${exitSignal ? `, signal ${exitSignal}` : ''}.`;

                    throw new ModelError(result || code !== 0 ? classify(message) : 'invalid_output', message);
                }

                let value = result.structured_output;

                if (!value || typeof value !== 'object') {
                    try {
                        value = JSON.parse(result.result ?? '');
                    } catch {
                        value = undefined;
                    }
                }

                if (!value || typeof value !== 'object') {
                    throw new ModelError('invalid_output', `no structured output: ${String(result.result).slice(0, 200)}`);
                }

                const usage: IModelUsage | undefined = result.usage ?
                    {
                        inputTokens: (result.usage.input_tokens ?? 0) +
                            (result.usage.cache_read_input_tokens ?? 0) +
                            (result.usage.cache_creation_input_tokens ?? 0),
                        outputTokens: result.usage.output_tokens ?? 0,
                    } :
                    undefined;

                return toDecision(value as Parameters<typeof toDecision>[0], usage);
            } finally {
                await rm(dir, { recursive: true, force: true });
            }
        },
    };
}

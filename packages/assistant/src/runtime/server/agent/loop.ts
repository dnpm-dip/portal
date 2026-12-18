import { z } from 'zod';
import type { AssistantErrorCode } from '../../shared/types';
import { DipError, ModelError, ToolError } from '../errors';
import type {
    IModelUsage,
    ITool,
    IToolContext,
    IToolSpec,
    ModelDecision,
    ModelMessage,
} from '../types';
import { findUnverifiedNumbers } from './numbers';
import { buildSystemPrompt } from './prompt';
import type { IAuditToolCall, IRunTurnOptions, ITurnResult } from './types';

const MAX_TOOL_CALLS_PER_STEP = 4;
const MAX_TOOL_RESULT_BYTES = 8192;

/** German user-facing messages for the error codes the loop can emit. */
const ERROR_MESSAGES = {
    model_timeout: 'Das Modell hat zu lange gebraucht. Bitte versuchen Sie es erneut.',
    model_unavailable: 'Das Modell ist derzeit nicht erreichbar. Bitte versuchen Sie es später erneut.',
    step_limit: 'Die maximale Anzahl von Schritten wurde erreicht. Bitte präzisieren Sie Ihre Frage.',
    internal: 'Ein interner Fehler ist aufgetreten. Bitte versuchen Sie es erneut.',
} as const;

type ErrorMessageKey = keyof typeof ERROR_MESSAGES;

function errorMessage(code: AssistantErrorCode): string {
    const key: ErrorMessageKey = code in ERROR_MESSAGES ? code as ErrorMessageKey : 'internal';

    return ERROR_MESSAGES[key];
}

/** Maps a ModelErrorKind to the SSE error code and its German message. */
function mapModelError(kind: string): { code: AssistantErrorCode; message: string } {
    switch (kind) {
        case 'timeout':
            return { code: 'model_timeout', message: ERROR_MESSAGES.model_timeout };
        case 'auth':
        case 'rate_limit':
        case 'network':
        case 'config':
            return { code: 'model_unavailable', message: ERROR_MESSAGES.model_unavailable };
        default:
            return { code: 'internal', message: ERROR_MESSAGES.internal };
    }
}

function toToolSpecs(tools: ITool[]): IToolSpec[] {
    return tools.map((tool) => ({
        name: tool.name,
        description: tool.description,
        parameters: z.toJSONSchema(tool.schema) as Record<string, unknown>,
    }));
}

/**
 * Runs one agent turn: calls the model up to `config.maxSteps` times, executes
 * the requested tool calls (at most 4 per step), and emits SSE events for every
 * step, the final answer and `done`. Always ends with `done`, also after errors.
 */
export async function runTurn(options: IRunTurnOptions): Promise<ITurnResult> {
    const {
        config, 
        provider, 
        tools, 
        user, 
        useCase, 
        conversation, 
        message, 
        emit, 
        signal, 
        dip, 
    } = options;
    const startTime = Date.now();
    const system = buildSystemPrompt(useCase, conversation.state);
    const toolSpecs = toToolSpecs(tools);
    const toolContext: IToolContext = {
        useCase,
        user,
        dip,
        state: conversation.state,
        emit,
        signal,
    };

    const messages: ModelMessage[] = [
        ...conversation.messages,
        { role: 'user', content: message },
    ];

    const usage: IModelUsage = { inputTokens: 0, outputTokens: 0 };
    const toolCallsLog: IAuditToolCall[] = [];
    const turnResults: unknown[] = [];
    const turnArguments: unknown[] = [];
    let steps = 0;
    let answer: string | undefined;
    let unverifiedNumbers: string[] = [];
    let errorCode: AssistantErrorCode | undefined;
    let invalidOutputRetries = 0;

    const emitError = (code: AssistantErrorCode) => {
        errorCode = code;
        emit({
            type: 'error',
            code,
            message: errorMessage(code),
        });
    };

    try {
        while (steps < config.maxSteps && !signal.aborted) {
            let decision: ModelDecision;

            try {
                decision = await provider.next({
                    system, 
                    messages, 
                    tools: toolSpecs, 
                    signal, 
                });
            } catch (e) {
                if (e instanceof ModelError) {
                    if (e.kind === 'invalid_output' && invalidOutputRetries === 0) {
                        invalidOutputRetries++;
                        messages.push({
                            role: 'user',
                            content: 'Your last response could not be parsed. ' +
                                'Respond with a single JSON object matching the required schema.',
                        });

                        continue;
                    }

                    const mapped = mapModelError(e.kind);

                    emitError(mapped.code);

                    break;
                }

                if (signal.aborted) {
                    break;
                }

                throw e;
            }

            if (signal.aborted) {
                break;
            }

            steps++;

            if (decision.usage) {
                usage.inputTokens += decision.usage.inputTokens;
                usage.outputTokens += decision.usage.outputTokens;
            }

            if (decision.type === 'answer') {
                answer = decision.text;
                unverifiedNumbers = findUnverifiedNumbers(answer, [...turnResults, ...turnArguments]);
                messages.push({ role: 'assistant', content: answer });
                emit({
                    type: 'answer',
                    text: answer,
                    unverifiedNumbers,
                    turn: conversation.turns + 1,
                });

                break;
            }

            const calls = decision.calls.slice(0, MAX_TOOL_CALLS_PER_STEP);

            messages.push({ role: 'tool_calls', calls: decision.calls });

            for (const call of calls) {
                const tool = tools.find((t) => t.name === call.name);
                const label = tool?.label ?? call.name;
                const stepId = call.id;

                emit({
                    type: 'step',
                    step: {
                        id: stepId, 
                        tool: call.name, 
                        label, 
                        status: 'running', 
                    },
                });

                const callStart = Date.now();
                let result: unknown;
                let ok = true;
                let errorMessage: string | undefined;

                if (!tool) {
                    ok = false;
                    errorMessage = `Unknown tool: ${call.name}`;
                    result = { error: errorMessage };
                } else {
                    const parsed = tool.schema.safeParse(call.arguments);

                    if (!parsed.success) {
                        ok = false;
                        errorMessage = parsed.error.issues[0]?.message ?? 'Invalid arguments';
                        result = { error: errorMessage };
                    } else {
                        try {
                            result = await tool.run(toolContext, parsed.data);
                            turnResults.push(result);
                            turnArguments.push(parsed.data);
                        } catch (e) {
                            ok = false;

                            if (e instanceof ToolError || e instanceof DipError) {
                                errorMessage = e.message;
                            } else {
                                errorMessage = 'internal error';
                                console.error(`[assistant] tool ${call.name} failed:`, e);
                            }

                            result = { error: errorMessage };
                        }
                    }
                }

                const ms = Date.now() - callStart;

                toolCallsLog.push({
                    name: call.name, 
                    arguments: call.arguments, 
                    ok, 
                    ms, 
                });

                if (ok) {
                    emit({
                        type: 'step',
                        step: {
                            id: stepId,
                            tool: call.name,
                            label,
                            status: 'ok',
                            summary: tool?.summarize?.(result),
                        },
                    });
                } else {
                    emit({
                        type: 'step',
                        step: {
                            id: stepId, 
                            tool: call.name, 
                            label, 
                            status: 'error', 
                            summary: errorMessage, 
                        },
                    });
                }

                const content = JSON.stringify(result).slice(0, MAX_TOOL_RESULT_BYTES);

                messages.push({
                    role: 'tool_result', 
                    callId: call.id, 
                    name: call.name, 
                    content, 
                });
            }
        }

        if (!answer && !errorCode && !signal.aborted && steps >= config.maxSteps) {
            emitError('step_limit');
        }
    } finally {
        const durationMs = Date.now() - startTime;

        emit({
            type: 'done',
            model: provider.id,
            steps,
            durationMs,
            usage: usage.inputTokens > 0 || usage.outputTokens > 0 ? usage : undefined,
        });

        if (answer) {
            conversation.messages.push(
                { role: 'user', content: message },
                { role: 'assistant', content: answer },
            );
            conversation.turns++;
        }

        conversation.updatedAt = Date.now();
    }

    return {
        steps,
        durationMs: Date.now() - startTime,
        usage,
        unverifiedNumbers,
        errorCode,
        toolCalls: toolCallsLog,
        answer,
    };
}

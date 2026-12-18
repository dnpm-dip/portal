import {
    createError,
    createEventStream,
    defineEventHandler,
    getRequestHeader,
    readBody,
} from 'h3';
import { useRuntimeConfig } from 'nitropack/runtime';
import { z } from 'zod';
import {
    getConversationStore,
    getRateLimiter,
    getTokenIntrospector,
    runTurn,
    writeAuditEntry,
} from './agent';
import { checkAssistantConfig, resolveAssistantConfig } from './config';
import { createDipClient } from './dip';
import { createProvider } from './providers';
import { createTools } from './tools';
import type { IAssistantConfig, IAssistantUser } from './types';
import { MESSAGE_MAX_LENGTH } from '../shared/constants';
import type { AssistantEvent, IChatRequest, UseCase } from '../shared/types';

const chatRequestSchema = z.object({
    conversationId: z.uuid().optional(),
    useCase: z.enum(['mtb', 'rd']),
    message: z.string().trim().min(1).max(MESSAGE_MAX_LENGTH),
});

function bearerToken(event: Parameters<typeof getRequestHeader>[0]): string | undefined {
    const header = getRequestHeader(event, 'authorization');

    return header?.startsWith('Bearer ') ? header.slice(7).trim() || undefined : undefined;
}

async function authenticate(config: IAssistantConfig, token: string): Promise<IAssistantUser> {
    const user = await getTokenIntrospector().introspect(config, token);

    if (!user) {
        throw createError({ statusCode: 401, statusMessage: 'Unauthorized' });
    }

    return user;
}

export default defineEventHandler(async (event) => {
    // 1. Configuration
    const config = resolveAssistantConfig(useRuntimeConfig(event));

    if (!config.enabled) {
        throw createError({ statusCode: 404, statusMessage: 'Not Found' });
    }

    const problems = checkAssistantConfig(config);

    if (problems.length > 0) {
        throw createError({ statusCode: 503, statusMessage: problems.join(' ') });
    }

    // 2. Token from the Authorization header only (never a cookie: no cross-site requests)
    const token = bearerToken(event);

    if (!token) {
        throw createError({ statusCode: 401, statusMessage: 'Unauthorized' });
    }

    // 3. Introspect the token
    const user = await authenticate(config, token);

    // 4. Validate the body
    const body = await readBody(event);
    const parsed = chatRequestSchema.safeParse(body);

    if (!parsed.success) {
        throw createError({ statusCode: 400, statusMessage: 'Bad Request' });
    }

    const {
        useCase, 
        message, 
        conversationId, 
    } = parsed.data as IChatRequest & { useCase: UseCase };

    // 5. Permission, rate limit, busy check
    const requiredPermission = `${useCase}_query_submit`;

    if (!user.permissions.includes(requiredPermission)) {
        throw createError({ statusCode: 403, statusMessage: 'Forbidden' });
    }

    if (!getRateLimiter().check(user.id, config.rateLimitPerMinute)) {
        throw createError({ statusCode: 429, statusMessage: 'Too Many Requests' });
    }

    const store = getConversationStore();
    let conversation = conversationId ? store.get(conversationId, user.id) : undefined;
    const isNew = !conversation;

    if (!conversation) {
        conversation = store.create(user.id);
    }

    if (conversation.running) {
        throw createError({ statusCode: 409, statusMessage: 'Conflict' });
    }

    conversation.running = true;
    store.touch(conversation.id);

    // 6. Event stream
    const stream = createEventStream(event);
    const abortController = new AbortController();

    stream.onClosed(() => abortController.abort());

    const hardDeadline = setTimeout(
        () => abortController.abort(),
        config.maxSteps * config.stepTimeoutMs,
    );

    const emit = (e: AssistantEvent) => {
        stream.push({ event: e.type, data: JSON.stringify(e) });
    };

    if (isNew) {
        emit({ type: 'conversation', conversationId: conversation.id });
    }

    // 7-9. Run the turn in the background: the response must start streaming before the turn ends.
    const dip = createDipClient({
        baseURL: config.apiUrl,
        token,
        timeoutMs: config.dipTimeoutMs,
    });
    const provider = createProvider(config);
    const active = conversation;

    const work = async () => {
        try {
            const result = await runTurn({
                config,
                provider,
                tools: createTools(),
                user,
                useCase,
                conversation: active,
                message,
                emit,
                signal: abortController.signal,
                dip,
            });

            const queries: Record<string, string> = {};

            for (const [handle, record] of Object.entries(active.state.queries)) {
                queries[handle] = record.queryId;
            }

            await writeAuditEntry(config.auditFile, {
                type: 'turn',
                time: new Date().toISOString(),
                userId: user.id,
                conversationId: active.id,
                turn: active.turns,
                useCase,
                question: message,
                toolCalls: result.toolCalls,
                queries,
                provider: provider.id,
                steps: result.steps,
                durationMs: result.durationMs,
                usage: result.usage.inputTokens > 0 ? result.usage : undefined,
                unverifiedNumbers: result.unverifiedNumbers,
                errorCode: result.errorCode,
            });
        } catch (e) {
            console.error('[assistant] turn failed', e);
            emit({
                type: 'error', 
                code: 'internal', 
                message: 'Interner Fehler des Assistenten.', 
            });
        } finally {
            clearTimeout(hardDeadline);
            active.running = false;
            await stream.close();
        }
    };

    // ponytail: fire-and-forget; errors are caught inside, the stream is always closed
    work().catch(() => undefined);

    return stream.send();
});

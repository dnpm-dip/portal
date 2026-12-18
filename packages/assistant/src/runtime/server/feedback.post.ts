import {
    createError,
    defineEventHandler,
    getRequestHeader,
    readBody,
    setResponseStatus,
} from 'h3';
import { useRuntimeConfig } from 'nitropack/runtime';
import { z } from 'zod';
import {
    getConversationStore,
    getTokenIntrospector,
    writeAuditEntry,
} from './agent';
import { checkAssistantConfig, resolveAssistantConfig } from './config';
import type { IFeedbackRequest } from '../shared/types';

const feedbackRequestSchema = z.object({
    conversationId: z.uuid(),
    turn: z.number().int().min(1),
    rating: z.enum(['up', 'down']),
    comment: z.string().optional(),
});

export default defineEventHandler(async (event) => {
    const config = resolveAssistantConfig(useRuntimeConfig(event));

    if (!config.enabled) {
        throw createError({ statusCode: 404, statusMessage: 'Not Found' });
    }

    const problems = checkAssistantConfig(config);

    if (problems.length > 0) {
        throw createError({ statusCode: 503, statusMessage: problems.join(' ') });
    }

    const header = getRequestHeader(event, 'authorization');
    const token = header?.startsWith('Bearer ') ? header.slice(7).trim() || undefined : undefined;

    if (!token) {
        throw createError({ statusCode: 401, statusMessage: 'Unauthorized' });
    }

    const user = await getTokenIntrospector().introspect(config, token);

    if (!user) {
        throw createError({ statusCode: 401, statusMessage: 'Unauthorized' });
    }

    const body = await readBody(event);
    const parsed = feedbackRequestSchema.safeParse(body);

    if (!parsed.success) {
        throw createError({ statusCode: 400, statusMessage: 'Bad Request' });
    }

    const {
        conversationId, 
        turn, 
        rating, 
        comment, 
    } = parsed.data as IFeedbackRequest;
    const conversation = getConversationStore().get(conversationId, user.id);

    if (!conversation) {
        throw createError({ statusCode: 404, statusMessage: 'Not Found' });
    }

    await writeAuditEntry(config.auditFile, {
        type: 'feedback',
        time: new Date().toISOString(),
        userId: user.id,
        conversationId,
        turn,
        rating,
        comment,
    });

    setResponseStatus(event, 204);

    return null;
});

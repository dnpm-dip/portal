import { randomUUID } from 'node:crypto';
import type { IConversation } from './types';

const TTL_MS = 60 * 60 * 1000;
const MAX_CONVERSATIONS = 500;

/**
 * In-memory conversation store. Conversations are bound to a user id; another
 * user's id behaves like an unknown id. A conversation expires 60 minutes after
 * its last use; the store holds at most 500 conversations and evicts the oldest first.
 */
export class ConversationStore {
    private readonly conversations = new Map<string, IConversation>();

    /** Returns the conversation if it exists, belongs to `userId` and has not expired. */
    get(id: string, userId: string): IConversation | undefined {
        const conversation = this.conversations.get(id);

        if (!conversation || conversation.userId !== userId) {
            return undefined;
        }

        if (Date.now() - conversation.updatedAt > TTL_MS) {
            this.conversations.delete(id);

            return undefined;
        }

        return conversation;
    }

    /** Creates a new conversation for `userId`, evicting the oldest when at capacity. */
    create(userId: string): IConversation {
        this.evictExpired();

        if (this.conversations.size >= MAX_CONVERSATIONS) {
            const oldest = this.conversations.keys().next().value;

            if (oldest !== undefined) {
                this.conversations.delete(oldest);
            }
        }

        const conversation: IConversation = {
            id: randomUUID(),
            userId,
            messages: [],
            state: { queries: {}, nextHandle: 1 },
            turns: 0,
            updatedAt: Date.now(),
            running: false,
        };

        this.conversations.set(conversation.id, conversation);

        return conversation;
    }

    /** Marks the conversation as used (resets the expiry timer). */
    touch(id: string): void {
        const conversation = this.conversations.get(id);

        if (conversation) {
            conversation.updatedAt = Date.now();
        }
    }

    private evictExpired(): void {
        const now = Date.now();

        for (const [id, conversation] of this.conversations) {
            if (now - conversation.updatedAt > TTL_MS) {
                this.conversations.delete(id);
            }
        }
    }
}

/** Process-wide singleton; Nitro may instantiate handlers more than once. */
let shared: ConversationStore | undefined;

export function getConversationStore(): ConversationStore {
    shared ??= new ConversationStore();

    return shared;
}

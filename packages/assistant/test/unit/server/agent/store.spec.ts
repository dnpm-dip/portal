// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { ConversationStore } from '../../../../src/runtime/server/agent/store';

describe('ConversationStore', () => {
    it('creates a conversation with a uuid and initial state', () => {
        const store = new ConversationStore();
        const conv = store.create('user-1');

        expect(conv.id).toMatch(/^[0-9a-f-]{36}$/);
        expect(conv.userId).toBe('user-1');
        expect(conv.messages).toEqual([]);
        expect(conv.state).toEqual({ queries: {}, nextHandle: 1 });
        expect(conv.turns).toBe(0);
        expect(conv.running).toBe(false);
    });

    it('returns the conversation for the owning user', () => {
        const store = new ConversationStore();
        const conv = store.create('user-1');

        expect(store.get(conv.id, 'user-1')).toBe(conv);
    });

    it('behaves like an unknown id for another user', () => {
        const store = new ConversationStore();
        const conv = store.create('user-1');

        expect(store.get(conv.id, 'user-2')).toBeUndefined();
    });

    it('returns undefined for an unknown id', () => {
        const store = new ConversationStore();

        expect(store.get('nonexistent', 'user-1')).toBeUndefined();
    });

    it('expires conversations after 60 minutes', () => {
        const store = new ConversationStore();
        const conv = store.create('user-1');

        // Simulate expiry by backdating updatedAt.
        conv.updatedAt = Date.now() - 61 * 60 * 1000;

        expect(store.get(conv.id, 'user-1')).toBeUndefined();
    });

    it('touch resets the expiry timer', () => {
        const store = new ConversationStore();
        const conv = store.create('user-1');

        conv.updatedAt = Date.now() - 59 * 60 * 1000;
        store.touch(conv.id);

        expect(store.get(conv.id, 'user-1')).toBe(conv);
    });

    it('evicts the oldest conversation when at capacity', () => {
        const store = new ConversationStore();
        const first = store.create('user-1');

        // Fill the store to capacity (500) plus one.
        for (let i = 0; i < 500; i++) {
            store.create(`user-${i}`);
        }

        expect(store.get(first.id, 'user-1')).toBeUndefined();
    });
});

import {
    afterEach,
    describe,
    expect,
    it,
    vi,
} from 'vitest';
import { useAssistantChat } from '../../../src/runtime/composables';
import type {
    AssistantEvent,
    IDistributionCard,
    IQueryCard,
} from '../../../src/runtime/shared/types';
import { eventsResponse } from '../../utils/stream';

vi.mock('@authup/client-web-kit', () => ({ injectStore: () => ({ accessToken: 'test-token' }) }));

function queryCard(count: number): IQueryCard {
    return {
        useCase: 'mtb',
        handle: 'q1',
        queryId: 'query-1',
        statement: `${count} Treffer`,
        criteria: [],
        count,
        url: '/mtb/query/query-1/summary',
        expiresAt: '2030-01-01T00:00:00.000Z',
    };
}

function resultCard(): IDistributionCard {
    return {
        kind: 'distribution',
        useCase: 'mtb',
        handle: 'q1',
        queryId: 'query-1',
        view: 'demographics',
        title: 'Altersverteilung',
        unit: 'Patienten',
        keyLabel: 'Alter',
        total: 2,
        rows: [],
    };
}

describe('useAssistantChat', () => {
    afterEach(() => {
        vi.unstubAllGlobals();
        vi.restoreAllMocks();
    });

    it('builds the turn from streamed events and updates steps and query cards', async () => {
        const events: AssistantEvent[] = [
            { type: 'conversation', conversationId: 'conversation-1' },
            {
                type: 'step',
                step: {
                    id: 'step-1',
                    tool: 'run_query',
                    label: 'Abfrage ausführen',
                    status: 'running',
                },
            },
            { type: 'query', card: queryCard(1) },
            { type: 'result', card: resultCard() },
            {
                type: 'step',
                step: {
                    id: 'step-1',
                    tool: 'run_query',
                    label: 'Abfrage ausführen',
                    status: 'ok',
                    summary: '2 Treffer',
                },
            },
            { type: 'query', card: queryCard(2) },
            {
                type: 'answer',
                text: 'Es gibt **2** Treffer.',
                unverifiedNumbers: ['3'],
                turn: 1,
            },
            {
                type: 'done',
                model: 'test-model',
                steps: 1,
                durationMs: 1250,
            },
        ];
        const fetchMock = vi.fn().mockResolvedValue(eventsResponse(events));

        vi.stubGlobal('fetch', fetchMock);

        const chat = useAssistantChat();

        await chat.send('Wie viele Treffer gibt es?');

        expect(chat.messages.value).toHaveLength(2);
        expect(chat.messages.value[0]).toMatchObject({
            role: 'user',
            text: 'Wie viele Treffer gibt es?',
        });
        expect(chat.conversationId.value).toBe('conversation-1');
        expect(chat.busy.value).toBe(false);

        const message = chat.messages.value[1];

        expect(message.steps).toHaveLength(1);
        expect(message.steps[0]).toMatchObject({
            id: 'step-1',
            status: 'ok',
            summary: '2 Treffer',
        });
        expect(message.cards).toHaveLength(2);
        expect(message.cards[0]).toMatchObject({
            handle: 'q1',
            count: 2,
        });
        expect(message.cards[1]).toMatchObject({
            kind: 'distribution',
            title: 'Altersverteilung',
        });
        expect(message).toMatchObject({
            text: 'Es gibt **2** Treffer.',
            unverifiedNumbers: ['3'],
            turn: 1,
            model: 'test-model',
            durationMs: 1250,
        });

        const [, init] = fetchMock.mock.calls[0];

        expect(fetchMock.mock.calls[0][0]).toBe('/assistant-api/chat');
        expect(init.headers.authorization).toBe('Bearer test-token');
        expect(JSON.parse(init.body)).toEqual({
            useCase: 'mtb',
            message: 'Wie viele Treffer gibt es?',
        });
    });

    it('aborts the active request', async () => {
        let requestSignal: AbortSignal | undefined;
        const fetchMock = vi.fn().mockImplementation((_url, init: RequestInit) => new Promise((_resolve, reject) => {
            requestSignal = init.signal as AbortSignal;
            requestSignal.addEventListener('abort', () => {
                const error = new Error('Aborted');

                error.name = 'AbortError';
                reject(error);
            });
        }));

        vi.stubGlobal('fetch', fetchMock);

        const chat = useAssistantChat();

        const pending = chat.send('Frage');

        await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledOnce());
        chat.abort();
        await pending;

        expect(requestSignal?.aborted).toBe(true);
        expect(chat.busy.value).toBe(false);
        expect(chat.messages.value[1].error).toBeUndefined();
    });

    it.each([
        [401, 'Ihre Sitzung ist abgelaufen. Bitte melden Sie sich erneut an.'],
        [429, 'Das Anfragelimit wurde erreicht. Bitte versuchen Sie es in einer Minute erneut.'],
    ])('shows a German error for HTTP %i', async (status, message) => {
        vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status })));

        const chat = useAssistantChat();

        await chat.send('Frage');

        expect(chat.messages.value[1].error).toBe(message);
        expect(chat.busy.value).toBe(false);
    });

    it('resets the conversation and keeps the selected use case', async () => {
        vi.stubGlobal('fetch', vi.fn().mockResolvedValue(eventsResponse([
            { type: 'conversation', conversationId: 'conversation-1' },
        ])));

        const chat = useAssistantChat();

        chat.selectedUseCase.value = 'rd';
        await chat.send('Frage');

        chat.reset();

        expect(chat.messages.value).toEqual([]);
        expect(chat.conversationId.value).toBeUndefined();
        expect(chat.selectedUseCase.value).toBe('rd');
    });
});

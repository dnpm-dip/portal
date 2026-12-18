import { injectStore } from '@authup/client-web-kit';
import {
    getCurrentInstance,
    onBeforeUnmount,
    ref,
} from 'vue';
import { AssistantRoute } from '../shared/constants';
import { createEventParser } from '../shared/sse';
import type {
    AssistantEvent,
    IChatRequest,
    UseCase,
} from '../shared/types';
import type {
    AssistantCard,
    IAssistantMessage,
} from './types';

const HTTP_ERROR_MESSAGES: Record<number, string> = {
    401: 'Ihre Sitzung ist abgelaufen. Bitte melden Sie sich erneut an.',
    403: 'Sie haben keine Berechtigung, den Assistenten zu verwenden.',
    404: 'Der Assistent ist derzeit nicht verfügbar.',
    409: 'Dieses Gespräch ist nicht mehr gültig. Bitte starten Sie ein neues Gespräch.',
    429: 'Das Anfragelimit wurde erreicht. Bitte versuchen Sie es in einer Minute erneut.',
    503: 'Der Assistent ist vorübergehend nicht verfügbar. Bitte versuchen Sie es später erneut.',
};

const DEFAULT_ERROR_MESSAGE = 'Die Anfrage konnte nicht verarbeitet werden. Bitte versuchen Sie es erneut.';

function isQueryCard(card: AssistantCard) {
    return !('kind' in card);
}

export function useAssistantChat() {
    const store = injectStore();
    const messages = ref<IAssistantMessage[]>([]);
    const busy = ref(false);
    const conversationId = ref<string>();
    const selectedUseCase = ref<UseCase>('mtb');
    let controller: AbortController | undefined;
    let nextMessageId = 0;

    const createMessage = (role: IAssistantMessage['role'], text = ''): IAssistantMessage => ({
        id: `message-${++nextMessageId}`,
        role,
        text,
        steps: [],
        cards: [],
        unverifiedNumbers: [],
    });

    const applyEvent = (message: IAssistantMessage, event: AssistantEvent) => {
        switch (event.type) {
            case 'conversation':
                conversationId.value = event.conversationId;

                break;
            case 'step': {
                const index = message.steps.findIndex((step) => step.id === event.step.id);

                if (index === -1) {
                    message.steps.push(event.step);
                } else {
                    message.steps.splice(index, 1, event.step);
                }

                break;
            }
            case 'query': {
                const index = message.cards.findIndex((card) => isQueryCard(card) && card.handle === event.card.handle);

                if (index === -1) {
                    message.cards.push(event.card);
                } else {
                    message.cards.splice(index, 1, event.card);
                }

                break;
            }
            case 'result':
                message.cards.push(event.card);

                break;
            case 'answer':
                message.text = event.text;
                message.unverifiedNumbers = event.unverifiedNumbers;
                message.turn = event.turn;

                break;
            case 'error':
                message.error = event.message;
                message.errorCode = event.code;

                break;
            case 'done':
                message.model = event.model;
                message.durationMs = event.durationMs;

                break;
        }
    };

    const abort = () => {
        controller?.abort();
        controller = undefined;
        busy.value = false;
    };

    const reset = () => {
        abort();
        messages.value = [];
        conversationId.value = undefined;
    };

    const send = async (input: string) => {
        const text = input.trim();

        if (!text || busy.value) {
            return;
        }

        const userMessage = createMessage('user', text);
        const assistantMessage = createMessage('assistant');

        messages.value.push(userMessage, assistantMessage);
        busy.value = true;
        controller = new AbortController();

        const currentController = controller;
        const request: IChatRequest = {
            useCase: selectedUseCase.value,
            message: text,
            ...(conversationId.value ? { conversationId: conversationId.value } : {}),
        };
        const parse = createEventParser((event) => applyEvent(assistantMessage, event));

        try {
            const response = await fetch(AssistantRoute.CHAT, {
                method: 'POST',
                headers: {
                    authorization: `Bearer ${store.accessToken}`,
                    'content-type': 'application/json',
                },
                body: JSON.stringify(request),
                signal: currentController.signal,
            });

            if (!response.ok) {
                assistantMessage.error = HTTP_ERROR_MESSAGES[response.status] ?? DEFAULT_ERROR_MESSAGE;

                return;
            }

            if (!response.body) {
                assistantMessage.error = DEFAULT_ERROR_MESSAGE;

                return;
            }

            const reader = response.body.getReader();
            const decoder = new TextDecoder();

            while (true) {
                const { done, value } = await reader.read();

                if (done) {
                    break;
                }

                parse(decoder.decode(value, { stream: true }));
            }

            parse(decoder.decode());
        } catch (error) {
            if ((error as { name?: string })?.name !== 'AbortError') {
                assistantMessage.error = DEFAULT_ERROR_MESSAGE;
            }
        } finally {
            if (controller === currentController) {
                controller = undefined;
                busy.value = false;
            }
        }
    };

    if (getCurrentInstance()) {
        onBeforeUnmount(abort);
    }

    return {
        messages,
        busy,
        conversationId,
        selectedUseCase,
        useCase: selectedUseCase,
        send,
        sendMessage: send,
        abort,
        reset,
    };
}

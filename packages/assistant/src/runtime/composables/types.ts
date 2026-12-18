import type {
    AssistantErrorCode,
    IAssistantStep,
    IQueryCard,
    ResultCard,
} from '../shared/types';

export type AssistantCard = IQueryCard | ResultCard;

export interface IAssistantMessage {
    id: string;
    role: 'user' | 'assistant';
    text: string;
    steps: IAssistantStep[];
    cards: AssistantCard[];
    unverifiedNumbers: string[];
    turn?: number;
    error?: string;
    errorCode?: AssistantErrorCode;
    model?: string;
    durationMs?: number;
}

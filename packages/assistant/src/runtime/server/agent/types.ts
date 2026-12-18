import type { AssistantErrorCode, AssistantEvent, UseCase } from '../../shared/types';
import type {
    IAssistantConfig,
    IAssistantUser,
    IConversationState,
    IDipClient,
    IModelProvider,
    IModelUsage,
    ITool,
    ModelMessage,
} from '../types';

/** A conversation as held by the store. Messages are already compacted (user/assistant only). */
export interface IConversation {
    id: string;
    userId: string;
    messages: ModelMessage[];
    state: IConversationState;
    turns: number;
    updatedAt: number;
    /** True while a turn is running; a second request gets 409. */
    running: boolean;
}

/** Options for one agent turn. */
export interface IRunTurnOptions {
    config: IAssistantConfig;
    provider: IModelProvider;
    tools: ITool[];
    user: IAssistantUser;
    useCase: UseCase;
    conversation: IConversation;
    message: string;
    emit: (event: AssistantEvent) => void;
    signal: AbortSignal;
    dip: IDipClient;
}

/** One tool call as recorded in the audit log. */
export interface IAuditToolCall {
    name: string;
    arguments: unknown;
    ok: boolean;
    ms: number;
}

/** One JSON line of the audit log. */
export interface IAuditEntry {
    type: 'turn' | 'feedback';
    time: string;
    userId: string;
    conversationId: string;
    turn?: number;
    useCase?: UseCase;
    question?: string;
    toolCalls?: IAuditToolCall[];
    /** Handle → DIP query id, for the queries known after the turn. */
    queries?: Record<string, string>;
    provider?: string;
    steps?: number;
    durationMs?: number;
    usage?: IModelUsage;
    unverifiedNumbers?: string[];
    errorCode?: AssistantErrorCode;
    /** Feedback fields. */
    rating?: 'up' | 'down';
    comment?: string;
}

/** Result of a turn, returned by runTurn for the route's audit line. */
export interface ITurnResult {
    steps: number;
    durationMs: number;
    usage: IModelUsage;
    unverifiedNumbers: string[];
    errorCode?: AssistantErrorCode;
    toolCalls: IAuditToolCall[];
    answer?: string;
}

import type { IAssistantConfig, IModelProvider, ProviderId } from '../types';
import { createCodexProvider } from './codex';
import { createFakeProvider } from './fake';
import { createOpenAIProvider } from './openai';

export * from './codex';
export * from './fake';
export * from './openai';
export * from './types';

const FACTORY: Record<ProviderId, (config: IAssistantConfig) => IModelProvider> = {
    'codex-cli': createCodexProvider,
    openai: createOpenAIProvider,
    fake: () => createFakeProvider(),
};

/** Builds the model provider selected by the settings. */
export function createProvider(config: IAssistantConfig): IModelProvider {
    return FACTORY[config.provider](config);
}

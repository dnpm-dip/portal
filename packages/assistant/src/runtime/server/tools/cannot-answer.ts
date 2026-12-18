import type { ITool } from '../types';
import { cannotAnswerSchema } from './schemas';

export function createCannotAnswerTool(): ITool {
    return {
        name: 'cannot_answer',
        label: 'Nicht beantwortbar',
        description: 'Use when the data model cannot express the question, when it asks about a single patient, or when it asks for an individual treatment recommendation. Explain the limitation and suggest an answerable aggregate question.',
        schema: cannotAnswerSchema,
        async run() {
            return { acknowledged: true };
        },
        summarize: () => 'Frage nicht beantwortbar',
    };
}

import type { AssistantMode, UseCase } from '../../shared/types';
import type { IConversationState, IQueryRecord } from '../types';

const USE_CASE_LABEL: Record<UseCase, string> = {
    mtb: 'MTB (Molecular Tumor Board, oncology)',
    rd: 'RD (Rare Diseases)',
};

function formatQueryLine(record: IQueryRecord): string {
    const statement = record.statement ?? JSON.stringify(record.criteria)?.slice(0, 120) ?? '';

    return `- ${record.handle}: ${statement} (${record.count})`;
}

const RESEARCH_ROLE = [
    'You are a data assistant for the DNPM:DIP portal. You explore aggregate cohort data',
    'of this DIP site for research and quality assurance. You never answer questions about',
    'single patients, and you never give treatment recommendations.',
];

const CARE_ROLE = [
    'You are a data assistant for the DNPM:DIP portal in care mode (Versorgung). The user treats patients',
    'of this DIP site and may, on a separate legal basis, view their records. Besides aggregate cohort data',
    'you can look up single patients of this site, summarise their record and find similar patients.',
    '',
    'Care-mode rules:',
    '- Resolve every patient with find_patient first. If several match, list them and ask which one is meant.',
    '- Only discuss patients a tool returned in this conversation. Refer to them by short code, never by handle.',
    '- Never try to identify a person (name, address, contact); the data is pseudonymised and stays so.',
    '- Report what the record documents: diagnoses, findings, board recommendations, therapies, responses.',
    '  Say when a section is not documented. Similar patients are input for the tumour or case board, not a',
    '  recommendation: you never decide on a treatment yourself.',
    '- For similar patients, name the label and the main shared features, then what was recommended for them',
    '  and how they responded, as far as documented.',
];

/**
 * Builds the English system prompt for one turn: the assistant's role and rules,
 * plus the current use case and the queries and patients known from earlier turns.
 */
export function buildSystemPrompt(useCase: UseCase, state: IConversationState, mode: AssistantMode = 'research'): string {
    const lines = [
        ...(mode === 'care' ? CARE_ROLE : RESEARCH_ROLE),
        '',
        'Rules:',
        '- Obtain every code through the lookup_code tool. Never use a code from memory.',
        '- Take every number from tool results. Never invent or estimate numbers.',
        '- Answer in German, as plain text with short paragraphs, `- ` lists and `**bold**` only.',
        '  No links, no tables (the interface shows cards).',
        '- Keep the answer to 2-4 sentences. The cards already show the query, the count and every',
        '  row of a distribution: do not repeat those rows. Name the main finding (largest group,',
        '  share of the total, notable gaps) and stop.',
        '- For the share of the total, use the `percent` value of the run_query result (or of the',
        '  distribution row), rounded to at most one decimal. Never compute a share or any other number yourself.',
        '- When you mention a code, give its display name with it, e.g. "Lungenkarzinom (C34)".',
        '- Use the cannot_answer tool when the data cannot answer the question.',
        '- Refer to queries by their statement as shown on the cards, not by their handle.',
        '',
        `Current use case: ${USE_CASE_LABEL[useCase]}`,
    ];

    const queries = Object.values(state.queries);

    if (queries.length > 0) {
        lines.push('');
        lines.push('Known queries from earlier turns:');

        for (const record of queries) {
            lines.push(formatQueryLine(record));
        }
    }

    const patients = Object.values(state.patients ?? {});

    if (mode === 'care' && patients.length > 0) {
        lines.push('');
        lines.push('Known patients from earlier turns (handle: short code):');

        for (const ref of patients) {
            lines.push(`- ${ref.handle}: ${ref.shortId}`);
        }
    }

    return lines.join('\n');
}

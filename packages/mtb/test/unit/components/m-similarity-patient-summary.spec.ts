import {
    afterEach,
    describe,
    expect,
    it,
} from 'vitest';
import { enableAutoUnmount } from '@vue/test-utils';
import { DFact } from '@dnpm-dip/vue';
import type { VueWrapper } from '@vue/test-utils';
import MSimilarityPatientSummary from '../../../src/runtime/components/core/similarity/MSimilarityPatientSummary.vue';
import { mountModuleComponent } from '../../utils';
import view from '@similarity-fixtures/mtb-index-patient.json';
import result from '@similarity-fixtures/mtb-search-result.json';
import toy from '@similarity-fixtures/mtb-search-result-toy.json';

enableAutoUnmount(afterEach);

function summaryValues(wrapper: VueWrapper) {
    return Object.fromEntries(wrapper.findAllComponents(DFact).map((fact) => [
        fact.props('label'),
        fact.text().slice(fact.props('label').length).trim(),
    ]));
}

describe('MSimilarityPatientSummary', () => {
    it.each(['compact', 'full'])('should show month precision and response codes in the %s summary', (variant) => {
        const summary = {
            ...view.patient,
            bestResponse: { response: { code: 'SD', display: 'Stable Disease' }, date: '2026-07' },
        };
        const { wrapper } = mountModuleComponent(MSimilarityPatientSummary, { summary, variant });

        expect(wrapper.text()).toContain('SD · 2026-07');
        expect(wrapper.text()).not.toContain('07/2026');
        expect(wrapper.findAll('[title]').some((node) => node.attributes('title').includes('Stable Disease'))).toBe(true);
    });

    it('should fall back to sex and vital status codes in compact and full summaries', () => {
        const summary = {
            ...view.patient,
            sex: { code: 'female', display: '' },
            vitalStatus: { code: 'alive', display: '' },
        };

        for (const variant of ['compact', 'full']) {
            const { wrapper } = mountModuleComponent(MSimilarityPatientSummary, { summary, variant });

            expect(wrapper.text()).toContain('female');
            expect(wrapper.text()).toContain('alive');
        }
    });

    it.each(['compact', 'full'] as const)('should treat the undefined evidence code as missing in %s summaries', (variant) => {
        const summary = {
            ...view.patient,
            lastRecommendation: {
                issuedOn: '2025-03-01',
                medications: [{ code: 'L01XX41', display: 'Eribulin' }],
                levelOfEvidence: 'undefined',
            },
        };
        const { wrapper } = mountModuleComponent(MSimilarityPatientSummary, { summary, variant });

        expect(wrapper.text()).not.toContain('undefined');
        expect(wrapper.text()).toContain('Eribulin');

        if (variant === 'compact') {
            expect(wrapper.get('p').attributes('title')).toContain('Evidenzgrad: –');
            expect(wrapper.text()).toContain('Empfehlung: Eribulin ·');
        } else {
            expect(summaryValues(wrapper).Evidenzgrad).toBe('–');
        }
    });

    it.each([view.patient, ...result.results.map((row) => row.summary), ...toy.results.map((row) => row.summary)])('should render contract summary %#', (summary) => {
        const { wrapper } = mountModuleComponent(MSimilarityPatientSummary, { summary });

        expect(wrapper.text()).toContain(String(summary.ageYears));
        expect(wrapper.text()).toContain(summary.sex.display);
        expect(wrapper.text()).toContain(summary.vitalStatus.display);
        expect(wrapper.text()).toContain(summary.mainDiagnosis!.code);
        expect(wrapper.text()).toContain('–');
    });

    it.each([null, 'Musterlingen'])('should map every first-row contract field with site %s', (managingSite) => {
        const { wrapper } = mountModuleComponent(MSimilarityPatientSummary, { summary: { ...result.results[0].summary, managingSite } });

        expect(summaryValues(wrapper)).toEqual({
            'Alter bei Diagnose': '58 Jahre',
            Geschlecht: 'Weiblich',
            Vitalstatus: 'Lebend',
            Standort: managingSite ?? '–',
            Hauptdiagnose: 'C34.3 · Bösartige Neubildung: Unterlappen (-Bronchus)',
            'Letzte Empfehlung': '2025-03-10 · Sotorasib',
            Evidenzgrad: 'm1A',
            'Bestes Ansprechen': 'PR · 2025-07-02',
        });
    });

    it('should render recommendation, evidence and response', () => {
        const summary = {
            ...view.patient,
            lastRecommendation: {
                issuedOn: '2025-03-01',
                medications: [{ code: 'A', display: 'Medikament A' }],
                levelOfEvidence: null,
            },
            bestResponse: { response: { code: 'PR', display: 'Partielle Remission' }, date: '2025-04-02' },
        };
        const { wrapper } = mountModuleComponent(MSimilarityPatientSummary, { summary });

        expect(wrapper.text()).toContain('2025-03-01 · Medikament A');
        expect(wrapper.text()).toContain('PR · 2025-04-02');
        expect(wrapper.find('[title="Partielle Remission"]').exists()).toBe(true);
        expect(summaryValues(wrapper).Evidenzgrad).toBe('–');
    });

    it('should show dashes for nullable MTB fields', () => {
        const { wrapper } = mountModuleComponent(MSimilarityPatientSummary, {
            summary: {
                ...view.patient,
                ageYears: null,
                mainDiagnosis: null,
            },
        });

        expect(Object.values(summaryValues(wrapper))).toEqual([
            '–',
            'Weiblich',
            'Lebend',
            '–',
            '–',
            '–',
            '–',
            '–',
        ]);
    });

    it.each([null, {}, { ...view.patient, ageYears: 'invalid' }])('should use a neutral placeholder for invalid data %#', (summary) => {
        const { wrapper } = mountModuleComponent(MSimilarityPatientSummary, { summary });

        expect(wrapper.text()).toBe('Zusammenfassung nicht verfügbar');
        expect(wrapper.find('dl').exists()).toBe(false);
    });

    it('should pair every full patient fact in one comparison row', () => {
        const candidate = result.results[0].summary;
        const indexFacts = mountModuleComponent(MSimilarityPatientSummary, { summary: view.patient }).wrapper;
        const candidateFacts = mountModuleComponent(MSimilarityPatientSummary, { summary: candidate }).wrapper;
        const { wrapper } = mountModuleComponent(MSimilarityPatientSummary, {
            summary: view.patient,
            candidate,
            variant: 'compare',
        });
        const rows = wrapper.findAll('[role=row]');

        expect(rows).toHaveLength(8);

        indexFacts.findAllComponents(DFact).forEach((fact, index) => {
            const label = fact.props('label');
            const row = rows.find((entry) => entry.get('[role=rowheader]').text() === label)!;
            const cells = row.findAll('[role=cell]');

            expect(rows.filter((entry) => entry.get('[role=rowheader]').text() === label)).toHaveLength(1);
            expect(cells).toHaveLength(2);
            expect(cells[0].text()).toBe(fact.findAll('span').at(-1)!.text());
            expect(cells[1].text()).toBe(candidateFacts.findAllComponents(DFact)[index].findAll('span').at(-1)!.text());
        });
    });

    it.each([view.patient, ...result.results.map((row) => row.summary), {
        ...view.patient,
        ageYears: null,
        mainDiagnosis: null,
    }])('should preserve every full fact %#', (summary) => {
        const full = mountModuleComponent(MSimilarityPatientSummary, { summary }).wrapper;
        const compact = mountModuleComponent(MSimilarityPatientSummary, { summary, variant: 'compact' }).wrapper;

        for (const [label, value] of Object.entries(summaryValues(full))) {
            expect(compact.get('p').attributes('title')).toContain(`${label}: ${value}`);
        }

        expect(compact.text().startsWith(summary.mainDiagnosis?.code ?? '–')).toBe(true);
        expect(compact.text()).toMatch(/Empfehlung|keine Empfehlung dokumentiert/);
        expect(compact.text()).toContain('Ansprechen');
        expect(full.findAll('dl[role]')).toHaveLength(0);
    });
});

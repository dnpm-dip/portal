import {
    afterEach,
    describe,
    expect,
    it,
} from 'vitest';
import { enableAutoUnmount } from '@vue/test-utils';
import { DFact } from '@dnpm-dip/vue';
import type { DOMWrapper, VueWrapper } from '@vue/test-utils';
import DSimilarityStatusBar from '../../../../vue/src/components/similarity/DSimilarityStatusBar.vue';
import MSimilarityPatientSummary from '../../../src/runtime/components/core/similarity/MSimilarityPatientSummary.vue';
import MSimilarityOverview from '../../../src/runtime/components/core/similarity/MSimilarityOverview.vue';
import { mountModuleComponent } from '../../utils';
import config from '@similarity-fixtures/mtb-config.json';
import view from '@similarity-fixtures/mtb-index-patient.json';
import result from '@similarity-fixtures/mtb-search-result.json';
import toy from '@similarity-fixtures/mtb-search-result-toy.json';

enableAutoUnmount(afterEach);

function labelValues(group: DOMWrapper<Element>) {
    return Object.fromEntries(group.findAll('dt').map((label) => [
        label.text(),
        label.element.nextElementSibling!.textContent!.trim(),
    ]));
}

function summaryValues(wrapper: VueWrapper) {
    return Object.fromEntries(wrapper.findAllComponents(DFact).map((fact) => [
        fact.props('label'),
        fact.text().slice(fact.props('label').length).trim(),
    ]));
}

describe('MTB patient summaries', () => {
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
    it.each(['compact', 'full'] as const)('treats the undefined evidence code as missing in %s summaries', (variant) => {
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

    it.each([view.patient, ...result.results.map((row) => row.summary), ...toy.results.map((row) => row.summary)])('renders contract summary %#', (summary) => {
        const { wrapper } = mountModuleComponent(MSimilarityPatientSummary, { summary });

        expect(wrapper.text()).toContain(String(summary.ageYears));
        expect(wrapper.text()).toContain(summary.sex.display);
        expect(wrapper.text()).toContain(summary.vitalStatus.display);
        expect(wrapper.text()).toContain(summary.mainDiagnosis!.code);
        expect(wrapper.text()).toContain('–');
    });

    it.each([null, 'Musterlingen'])('maps every first-row contract field with site %s', (managingSite) => {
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

    it('renders recommendation, evidence and response', () => {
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

    it('shows dashes for nullable MTB fields', () => {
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

    it.each([null, {}, { ...view.patient, ageYears: 'invalid' }])('uses a neutral placeholder for invalid data %#', (summary) => {
        const { wrapper } = mountModuleComponent(MSimilarityPatientSummary, { summary });

        expect(wrapper.text()).toBe('Zusammenfassung nicht verfügbar');
        expect(wrapper.find('dl').exists()).toBe(false);
    });
});

describe.each([['default', result], ['toy', toy]])('MTB overview (%s)', (_name, fixture) => {
    it('maps distinct counts to every label, including the response distribution', () => {
        const { wrapper } = mountModuleComponent(MSimilarityOverview, {
            overview: {
                ...fixture.overview,
                hits: 35,
                withRecommendation: 30,
                therapyStarted: 25,
                evaluable: 20,
                responders: 9,
                bestResponse: {
                    CR: 2,
                    PR: 3,
                    MR: 4,
                    SD: 5,
                    PD: 6,
                },
            },
            counts: fixture.counts,
        });

        expect(labelValues(wrapper.get('[data-testid="mtb-similarity-overview"]'))).toEqual({
            Treffer: '35',
            'Mit Empfehlung': '30',
            'Therapie begonnen': '25',
            Auswertbar: '20',
            Ansprechen: '9',
            CR: '2',
            PR: '3',
            MR: '4',
            SD: '5',
            PD: '6',
        });
        expect(wrapper.get('h2').text()).toBe('Bestes Ansprechen');
        expect(wrapper.get('section[aria-labelledby]').attributes('aria-labelledby')).toBe(wrapper.get('h2').attributes('id'));
        expect(wrapper.findAll('dl[role]')).toHaveLength(0);
    });

    it('renders all adapter counts and response counts', () => {
        const { wrapper } = mountModuleComponent(MSimilarityOverview, { overview: fixture.overview, counts: fixture.counts });
        const { overview } = fixture;

        if (overview.hits === 0) {
            expect(wrapper.text()).toBe('Kein Fall erreicht die Trefferschwelle.');

            return;
        }

        expect(wrapper.findAll('dd').map((field) => field.text())).toEqual([
            overview.hits,
            overview.withRecommendation,
            overview.therapyStarted,
            overview.evaluable,
            overview.responders,
            ...Object.values(overview.bestResponse),
        ].map(String));
    });

    it('renders an empty state for zero hits', () => {
        const { wrapper } = mountModuleComponent(MSimilarityOverview, { overview: { ...fixture.overview, hits: 0 }, counts: fixture.counts });

        expect(wrapper.text()).toBe('Kein Fall erreicht die Trefferschwelle.');
        expect(wrapper.find('dl').exists()).toBe(false);
    });

    it('should hide a null overview and omit unavailable counts', () => {
        const counts = {
            ...fixture.counts,
            eligible: null,
            byLabel: null,
        };
        const { wrapper } = mountModuleComponent(MSimilarityOverview, { overview: null, counts });
        const status = mountModuleComponent(DSimilarityStatusBar, {
            counts,
            descriptor: config.metrics.find((metric) => metric.id === fixture.metric),
            warnings: [],
        });

        expect(wrapper.text()).toBe('');
        expect(wrapper.find('dl').exists()).toBe(false);
        expect(status.wrapper.text()).not.toContain('davon');
        expect(status.wrapper.text()).not.toContain('–');
    });
});

it.each([view.patient, ...result.results.map((row) => row.summary), {
    ...view.patient,
    ageYears: null,
    mainDiagnosis: null,
}])('compact MTB summary preserves every full fact %#', (summary) => {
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
it.each([result.overview, {
    ...result.overview,
    bestResponse: null,
    withRecommendation: null,
    therapyStarted: null,
    evaluable: null,
    responders: null,
}])('compact MTB overview preserves every full fact %#', (overview) => {
    const full = mountModuleComponent(MSimilarityOverview, { overview, counts: result.counts }).wrapper;
    const compact = mountModuleComponent(MSimilarityOverview, {
        overview,
        counts: result.counts,
        variant: 'compact',
    }).wrapper;

    expect(compact.text()).toContain(`${overview.hits} Treffer`);

    if (overview.withRecommendation !== null) {
        expect(compact.text()).toContain(`${overview.withRecommendation} mit Empfehlung`);
        expect(compact.text()).toContain(`${overview.evaluable} mit Verlaufsdaten`);
        expect(compact.text()).toContain(`objektives Ansprechen (CR/PR): ${overview.responders}`);
    } else {
        expect(compact.text()).not.toContain('–');
    }

    expect(full.findAll('dl[role]')).toHaveLength(0);
});

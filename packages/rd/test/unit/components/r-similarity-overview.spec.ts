import {
    afterEach,
    describe,
    expect,
    it,
} from 'vitest';
import { enableAutoUnmount } from '@vue/test-utils';
import { DFact } from '@dnpm-dip/vue';
import DSimilarityStatusBar from '../../../../vue/src/components/similarity/DSimilarityStatusBar.vue';
import RSimilarityOverview from '../../../src/runtime/components/core/similarity/RSimilarityOverview.vue';
import config from '@similarity-fixtures/rd-config.json';
import result from '@similarity-fixtures/rd-search-result.json';
import { mountModuleComponent } from '../../utils';

enableAutoUnmount(afterEach);

describe('RSimilarityOverview', () => {
    describe.each([result])('dataset', (fixture) => {
        it('should render counts from the overview rather than returned rows', () => {
            const { wrapper } = mountModuleComponent(RSimilarityOverview, { overview: fixture.overview, counts: fixture.counts });

            expect(wrapper.text()).toContain('Treffer1');
            expect(wrapper.text()).toContain('Bestätigt1');
            expect(wrapper.text()).toContain('Teilweise bestätigt0');
            expect(wrapper.text()).toContain('Vorläufig0');
            expect(wrapper.text()).toContain('Nicht bestätigt0');
            expect(wrapper.text()).toContain('ORPHA:33069 – Dravet-Syndrom: 1');
            expect(wrapper.text()).toContain('SCN1A: 1');

            const labels = wrapper.findAllComponents(DFact).map((fact) => fact.props('label'));

            expect(labels).not.toContain('Geprüft');
            expect(labels).not.toContain('Geeignet');
            expect(labels).not.toContain('Zurückgegeben');
        });

        it.each(['full', 'compact'] as const)('should render the empty state for zero hits in the %s overview', (variant) => {
            const { wrapper } = mountModuleComponent(RSimilarityOverview, {
                overview: { ...fixture.overview, hits: 0 },
                counts: fixture.counts,
                variant,
            });

            expect(wrapper.get('[role="status"]').text()).toBe('Kein Fall erreicht die Trefferschwelle.');
            expect(wrapper.find('[role="group"][aria-label="Ergebnisübersicht"]').exists()).toBe(false);
            expect(wrapper.find('[title]').exists()).toBe(false);
            wrapper.unmount();
        });

        it('should hide overview details and show unknown counts for a null overview', () => {
            const counts = {
                ...fixture.counts,
                eligible: null,
                byLabel: null,
            };
            const { wrapper } = mountModuleComponent(RSimilarityOverview, { overview: null, counts });
            const status = mountModuleComponent(DSimilarityStatusBar, {
                counts,
                descriptor: config.metrics[0],
                warnings: [],
            });

            expect(wrapper.text()).toBe('');
            expect(wrapper.find('[role="group"][aria-label="Ergebnisübersicht"]').exists()).toBe(false);
            expect(status.wrapper.text()).not.toContain('davon');
            expect(status.wrapper.text()).not.toContain('–');
        });
    });

    it.each([result.overview, {
        ...result.overview,
        byVerificationStatus: null,
        topDiagnoses: null,
        topGenes: null,
    }])('should preserve every full fact %#', (overview) => {
        const full = mountModuleComponent(RSimilarityOverview, { overview, counts: result.counts }).wrapper;
        const compact = mountModuleComponent(RSimilarityOverview, {
            overview,
            counts: result.counts,
            variant: 'compact',
        }).wrapper;

        for (const fact of full.findAllComponents(DFact)) {
            if (fact.findAll('dd, li').length || fact.props('label') === 'Treffer') {
                expect(compact.text()).toContain(`${fact.props('label')}:`);
            }

            for (const value of fact.findAll('dd, li')) {
                expect(compact.text()).toContain(value.text());
            }
        }

        if (!overview.byVerificationStatus) {
            expect(compact.text()).not.toContain('Verifikationsstatus:');
        }

        if (!overview.topDiagnoses) {
            expect(compact.text()).not.toContain('Häufigste Diagnosen:');
        }

        if (!overview.topGenes) {
            expect(compact.text()).not.toContain('Häufigste Gene:');
        }
    });
});

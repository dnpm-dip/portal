import { DKVChartTableSwitch } from '@dnpm-dip/vue';
import { mountComponent } from '@dnpm-dip/vue/testing';
import {
    describe,
    expect,
    it,
} from 'vitest';
import AssistantResultCard from '../../../src/runtime/components/AssistantResultCard.vue';
import type { IDistributionCard } from '../../../src/runtime/shared/types';

describe('AssistantResultCard', () => {
    it('maps distribution rows and appends Sonstige', () => {
        const card: IDistributionCard = {
            kind: 'distribution',
            useCase: 'rd',
            handle: 'q1',
            queryId: 'query-1',
            view: 'demographics',
            title: 'Geschlechterverteilung',
            unit: 'Fälle',
            keyLabel: 'Geschlecht',
            total: 10,
            rows: [
                {
                    key: 'female',
                    label: 'Weiblich',
                    count: 6,
                    percent: 60,
                },
            ],
            other: {
                count: 4,
                percent: 40,
            },
        };
        const { wrapper } = mountComponent(AssistantResultCard, { card });
        const chartTable = wrapper.findComponent(DKVChartTableSwitch);

        expect(chartTable.props('data')).toEqual([
            {
                key: 'Weiblich',
                value: {
                    count: 6,
                    percent: 60,
                },
            },
            {
                key: 'Sonstige',
                value: {
                    count: 4,
                    percent: 40,
                },
            },
        ]);
        expect(wrapper.text()).toContain('Geschlechterverteilung');
        expect(wrapper.text()).toContain('Fälle');
        expect(wrapper.text()).toContain('N = 10');
    });

    it('shows the note of a distribution card', () => {
        const card: IDistributionCard = {
            kind: 'distribution',
            useCase: 'mtb',
            handle: 'q1',
            queryId: 'query-1',
            view: 'cohorts',
            title: 'Kohorten-Zugehörigkeit',
            unit: 'Patienten',
            keyLabel: 'Kohorte',
            total: 301,
            rows: [{
                key: 'msk-chord-2024', 
                label: 'MSK-CHORD (Jee et al. 2024)', 
                count: 120, 
                percent: 39.87,
            }],
            note: 'Ein Patient kann mehreren Kohorten angehören; Anteile bezogen auf alle 301 Patienten, Summe über 100 % möglich.',
        };
        const { wrapper } = mountComponent(AssistantResultCard, { card });

        expect(wrapper.text()).toContain('Ein Patient kann mehreren Kohorten angehören');
    });
});


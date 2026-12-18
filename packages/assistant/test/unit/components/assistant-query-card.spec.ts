import { mountComponent } from '@dnpm-dip/vue/testing';
import { VCButton } from '@vuecs/button';
import {
    afterEach,
    describe,
    expect,
    it,
} from 'vitest';
import type { VueWrapper } from '@vue/test-utils';
import AssistantQueryCard from '../../../src/runtime/components/AssistantQueryCard.vue';
import type { IQueryCard } from '../../../src/runtime/shared/types';

const mounted: VueWrapper[] = [];

function createCard(extra: Partial<IQueryCard> = {}): IQueryCard {
    return {
        useCase: 'rd',
        handle: 'q1',
        queryId: 'query-1',
        statement: 'Fälle mit Marfan-Syndrom',
        criteria: [
            {
                label: 'Diagnose',
                values: ['Marfan-Syndrom'],
                operator: 'or',
            },
        ],
        count: 12,
        total: 100,
        url: '/rd/query/query-1',
        expiresAt: '2030-01-01T00:00:00.000Z',
        ...extra,
    };
}

function mountCard(card: IQueryCard) {
    const result = mountComponent(AssistantQueryCard, { card });

    mounted.push(result.wrapper);

    return result;
}

describe('AssistantQueryCard', () => {
    afterEach(() => {
        mounted.splice(0).forEach((wrapper) => wrapper.unmount());
    });

    it('hides the query link for zero matches', () => {
        const { wrapper } = mountCard(createCard({
            queryId: '',
            count: 0,
            url: '',
        }));

        expect(wrapper.text()).toContain('Keine Treffer – es wurde keine Abfrage angelegt.');
        expect(wrapper.findComponent(VCButton).exists()).toBe(false);
    });

    it('shows the expiry line instead of the link after expiresAt', () => {
        const { wrapper } = mountCard(createCard({ expiresAt: '2000-01-01T00:00:00.000Z' }));

        expect(wrapper.text()).toContain('Die Abfrage-Sitzung ist abgelaufen. Stellen Sie die Frage erneut, um sie neu anzulegen.');
        expect(wrapper.findComponent(VCButton).exists()).toBe(false);
    });

    it('links to the query while the session is valid', () => {
        const { wrapper } = mountCard(createCard());

        expect(wrapper.text()).toContain('Marfan-Syndrom');
        expect(wrapper.findComponent(VCButton).text()).toContain('Im Abfragebereich öffnen');
    });
});

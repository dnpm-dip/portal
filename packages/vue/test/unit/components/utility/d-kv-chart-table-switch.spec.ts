import { describe, expect, it } from 'vitest';
import { h } from 'vue';
import { DKVChartTableSwitch } from '../../../../src';
import { mountComponent } from '../../../../src/testing';

const slots = {
    chart: () => h('div', { class: 'chart-view' }, 'chart'),
    table: () => h('div', { class: 'table-view' }, 'table'),
};

function mount() {
    const { wrapper } = mountComponent(DKVChartTableSwitch, { data: [] }, {});

    return wrapper;
}

describe('DKVChartTableSwitch', () => {
    it('should render the table view by default', () => {
        const { wrapper } = mountComponent(
            { render: () => h(DKVChartTableSwitch, { data: [] }, slots) },
            {},
            {},
        );

        expect(wrapper.find('.table-view').exists()).toBe(true);
        expect(wrapper.find('.chart-view').exists()).toBe(false);
    });

    it('should switch between chart and table view via the segments', async () => {
        const { wrapper } = mountComponent(
            { render: () => h(DKVChartTableSwitch, { data: [] }, slots) },
            {},
            {},
        );

        const segment = (label: string) => wrapper.find(`button[aria-label="${label}"]`);

        expect(segment('Tabelle').attributes('aria-checked')).toBe('true');

        await segment('Diagramm').trigger('click');

        expect(wrapper.find('.chart-view').exists()).toBe(true);
        expect(wrapper.find('.table-view').exists()).toBe(false);
        expect(segment('Diagramm').attributes('aria-checked')).toBe('true');

        await segment('Tabelle').trigger('click');

        expect(wrapper.find('.table-view').exists()).toBe(true);
        expect(wrapper.find('.chart-view').exists()).toBe(false);
    });

    it('should render two segment buttons', () => {
        const wrapper = mount();

        expect(wrapper.findAll('button[role="radio"]')).toHaveLength(2);
    });
});

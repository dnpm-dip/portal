import { mountComponent } from '@dnpm-dip/vue/testing';
import {
    describe,
    expect,
    it,
} from 'vitest';
import AssistantAnswer from '../../../src/runtime/components/AssistantAnswer.vue';

describe('AssistantAnswer', () => {
    it('escapes model text and marks every unverified number', () => {
        const { wrapper } = mountComponent(AssistantAnswer, {
            text: '<script>alert("unsafe")</script>\n\n**2** von 10\n- 2 Fälle',
            unverifiedNumbers: ['2'],
            model: 'test-model',
            durationMs: 1500,
        });

        expect(wrapper.find('script').exists()).toBe(false);
        expect(wrapper.html()).toContain('&lt;script&gt;');
        expect(wrapper.find('strong').text()).toBe('2');

        const marks = wrapper.findAll('mark');

        expect(marks).toHaveLength(2);
        expect(marks.every((mark) => mark.attributes('title') === 'Diese Zahl kommt in keinem Abfrageergebnis vor.')).toBe(true);
        expect(wrapper.findAll('li')).toHaveLength(1);
        expect(wrapper.text()).toContain('test-model');
        expect(wrapper.text()).toContain('1,5 s');
    });

    it('marks whole numbers only, not digits inside larger numbers', () => {
        const { wrapper } = mountComponent(AssistantAnswer, {
            text: '102 Fälle, davon 10 mit 10.329, ICD-10 und 1,10 %',
            unverifiedNumbers: ['10'],
            model: 'test-model',
            durationMs: 1000,
        });

        const marks = wrapper.findAll('mark');

        expect(marks).toHaveLength(1);
        expect(marks[0]?.text()).toBe('10');
    });
});

import { flushPromises } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import MSearchMedicationForm from '../../../src/runtime/components/core/search/MSearchMedicationForm.vue';
import { mountModuleComponent } from '../../utils';

async function mountForm(usage: string[]) {
    const { wrapper } = mountModuleComponent(MSearchMedicationForm, { drugs: [], usage });

    await flushPromises();

    const choice = (label: string) => {
        const button = wrapper.findAll('[data-segmented] [role="checkbox"]').find((el) => el.text() === label);

        if (!button) {
            throw new Error(`The choice ${label} is not rendered.`);
        }

        return button;
    };

    return { wrapper, choice };
}

describe('MSearchMedicationForm', () => {
    it('should preselect the given usage', async () => {
        const { choice } = await mountForm(['used']);

        expect(choice('Empfohlen?').attributes('aria-checked')).toBe('false');
        expect(choice('Verabreicht?').attributes('aria-checked')).toBe('true');
    });

    it('should select several usages at once and emit each change', async () => {
        const { wrapper, choice } = await mountForm(['used']);

        await choice('Empfohlen?').trigger('click');
        await choice('Verabreicht?').trigger('click');

        expect(wrapper.emitted('updated')).toEqual([
            [{
                combination: false, 
                usage: ['used', 'recommended'], 
                drugs: [], 
            }],
            [{
                combination: false, 
                usage: ['recommended'], 
                drugs: [], 
            }],
        ]);
    });
});

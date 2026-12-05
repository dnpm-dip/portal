import { enableAutoUnmount } from '@vue/test-utils';
import {
    afterEach,
    describe,
    expect,
    it,
} from 'vitest';
import DSimilarityShareBar from '../../../src/components/core/similarity/DSimilarityShareBar.vue';
import { mountComponent } from '../../../src/testing';
import { cases } from './helpers';

enableAutoUnmount(afterEach);

describe('DSimilarityShareBar', () => {
    it.each(cases)('should describe weight shares only for a supported metric ($name)', (fixture) => {
        const { descriptor, view } = fixture;
        const { wrapper } = mountComponent(DSimilarityShareBar, { descriptor, parameters: view.request.parameters });
        const supported = descriptor.aggregation.kind === 'WEIGHTED_SUM' && descriptor.modalities.length >= 3;

        expect(wrapper.find('figure[aria-label="Gewichtsanteile"]').exists()).toBe(supported);

        if (!supported) {
            return;
        }

        {
            const weights = descriptor.modalities.map((modality) => {
                const spec = descriptor.parameters.find((parameter) => parameter.modality === modality.id && parameter.kind === 'WEIGHT_STEP')!;

                return descriptor.aggregation.stepWeights![Number(view.request.parameters[spec.id])];
            });
            const total = weights.reduce((sum, weight) => sum + weight, 0);

            descriptor.modalities.forEach((modality, index) => {
                expect(wrapper.get('figcaption').text()).toContain(`${modality.label}: ${Math.round(weights[index] / total * 100)} %`);
            });
        }
    });
});

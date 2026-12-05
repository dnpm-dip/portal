import { enableAutoUnmount, flushPromises } from '@vue/test-utils';
import {
    afterEach,
    describe,
    expect,
    it,
    vi,
} from 'vitest';

import { mountComponent } from '../../../src/testing';

import {
    cases,
} from './helpers';

import DSimilarityRadar from '../../../src/components/core/similarity/DSimilarityRadar.vue';

import DSimilarityShareBar from '../../../src/components/core/similarity/DSimilarityShareBar.vue';

import { vertexOf } from '../../../src/components/core/similarity/radar-geometry';

afterEach(async () => {
    await flushPromises();
    vi.useRealTimers();
    vi.restoreAllMocks();
    document.body.replaceChildren();
});
enableAutoUnmount(afterEach);

describe('DSimilarityRadar', () => {
    describe.each(cases)('DSimilarityRadar', (fixture) => {
        const {
            descriptor,
            view,

        } = fixture;

        it('should render radar weights and shares only when supported', async () => {
            const props = {
                descriptor,
                parameters: view.request.parameters,
                preset: view.request.parameters,
            };
            const radar = mountComponent(DSimilarityRadar, props).wrapper;

            await flushPromises();

            const shares = mountComponent(DSimilarityShareBar, props).wrapper;

            await flushPromises();

            const visible = descriptor.aggregation.kind === 'WEIGHTED_SUM' && descriptor.modalities.length >= 3;

            expect(radar.find('svg').exists()).toBe(visible);
            expect(shares.find('figure').exists()).toBe(visible);

            if (visible) {
                expect(radar.find('[data-preset]').exists()).toBe(false);

                const weight = descriptor.parameters.find((p) => p.kind === 'WEIGHT_STEP')!;

                await radar.setProps({ parameters: { ...view.request.parameters, [weight.id]: 1 } });
                expect(radar.find('[data-preset]').exists()).toBe(true);

                for (const [i, modality] of descriptor.modalities.entries()) {
                    const spec = descriptor.parameters.find((p) => p.modality === modality.id && p.kind === 'WEIGHT_STEP')!;
                    const value = spec.id === weight.id ? 1 : view.request.parameters[spec.id];
                    const index = spec.options!.findIndex((o) => o.value === value);
                    const point = vertexOf(index, spec.options!.length - 1, i, descriptor.modalities.length, 70);
                    const circle = radar.findAll('circle')[i];

                    expect(circle.attributes('aria-label')).toBe(`Radar: ${modality.label}`);

                    expect(Number(circle.attributes('cx'))).toBeCloseTo(point.x);
                    expect(Number(circle.attributes('cy'))).toBeCloseTo(point.y);
                    expect(radar.get('figcaption').text()).toContain(`${modality.label}: ${spec.options![index].label}`);
                }

                vi.spyOn(radar.get('svg').element, 'getBoundingClientRect').mockReturnValue({
                    left: 0,
                    top: 0,
                    width: 200,
                    height: 200,
                } as DOMRect);
                await radar.get('svg').trigger('pointerdown', {
                    clientX: 100,
                    clientY: 30,
                    pointerId: 1,
                });
                expect(radar.emitted('update:parameter')!.at(-1)).toEqual([weight.id, weight.options!.at(-1)!.value]);

                const circles = radar.findAll('circle');

                expect(circles).toHaveLength(descriptor.modalities.length);
                await circles[0].trigger('keydown', { key: 'ArrowDown' });
                expect(radar.emitted('update:parameter')).toHaveLength(2);

                const weights = descriptor.modalities.map((m) => {
                    const spec = descriptor.parameters.find((p) => p.kind === 'WEIGHT_STEP' && p.modality === m.id)!;

                    return descriptor.aggregation.stepWeights![Number(view.request.parameters[spec.id])];
                });
                const segments = shares.findAll('div[aria-hidden] span');

                expect(segments).toHaveLength(weights.filter((w) => w > 0).length);
            }

            radar.unmount();
            shares.unmount();
        });
    });
});

describe('DSimilarityRadar', () => {
    const sample = cases[0];

    describe('DSimilarityRadar', () => {
        it('should offer the same user weight axes as towers and hide a radar with fewer than three', async () => {
            const descriptor = structuredClone(sample.descriptor);
            const weights = descriptor.parameters.filter((parameter) => parameter.kind === 'WEIGHT_STEP');

            weights[0].visibility = 'HIDDEN';
            weights[1].visibility = 'ADVANCED';

            const { wrapper } = mountComponent(DSimilarityRadar, { descriptor, parameters: sample.view.request.parameters });

            await flushPromises();

            expect(wrapper.findAll('[role="slider"]').map((slider) => slider.attributes('aria-label'))).toEqual(weights.slice(2).map((weight) => `Radar: ${weight.label}`));
            weights[2].visibility = 'HIDDEN';
            await wrapper.setProps({ descriptor: structuredClone(descriptor) });
            expect(wrapper.find('[role="slider"]').exists()).toBe(false);
        });
        it('should clamp an unknown radar weight to zero and allow keyboard adjustment', async () => {
            const spec = sample.descriptor.parameters.find((parameter) => parameter.kind === 'WEIGHT_STEP')!;
            const { wrapper } = mountComponent(DSimilarityRadar, {
                descriptor: sample.descriptor,
                parameters: { ...sample.view.request.parameters, [spec.id]: 'old-value' },
            });

            await flushPromises();

            const slider = wrapper.get(`[role="slider"][aria-label="Radar: ${spec.label}"]`);

            expect(slider.attributes('aria-valuenow')).toBe('0');
            await slider.trigger('keydown', { key: 'ArrowUp' });
            expect(wrapper.emitted('update:parameter')?.[0]).toEqual([spec.id, spec.options![1].value]);
        });
    });
});

describe('DSimilarityRadar', () => {
    const fixture = cases[0];

    it('should clamp the last weight and disable conditional axes', async () => {
        const descriptor = structuredClone(fixture.descriptor);
        const weights = descriptor.parameters.filter((p) => p.kind === 'WEIGHT_STEP');
        const parameters = { ...fixture.view.request.parameters, ...Object.fromEntries(weights.map((p, i) => [p.id, i ? 0 : 1])) };
        const { wrapper } = mountComponent(DSimilarityRadar, { descriptor, parameters });

        await flushPromises();

        const circle = wrapper.findAll('circle')[0];

        await circle.trigger('keydown', { key: 'Home' });
        await circle.trigger('keydown', { key: 'ArrowDown' });
        vi.spyOn(wrapper.get('svg').element, 'getBoundingClientRect').mockReturnValue({
            left: 0,
            top: 0,
            width: 200,
            height: 200,
        } as DOMRect);
        await wrapper.get('svg').trigger('pointerdown', {
            clientX: 100,
            clientY: 99,
            pointerId: 1,
        });
        expect(wrapper.emitted('update:parameter')).toBeUndefined();
        weights[0].enabledWhen = { parameter: 'switch', notEquals: false };
        await wrapper.setProps({ descriptor, parameters: { ...parameters, switch: false } });
        expect(circle.attributes('aria-disabled')).toBe('true');
        expect(circle.attributes('tabindex')).toBe('-1');
        await circle.trigger('keydown', { key: 'ArrowUp' });
        await wrapper.get('svg').trigger('pointerdown', {
            clientX: 100,
            clientY: 30,
            pointerId: 1,
        });
        expect(wrapper.emitted('update:parameter')).toBeUndefined();
        weights.forEach((p) => {
            p.options = p.options!.slice(0, 3);
        });
        await wrapper.setProps({ descriptor: structuredClone(descriptor) });
        expect(wrapper.findAll('polygon:not([data-preset])')).toHaveLength(3);
        wrapper.unmount();
    });
});

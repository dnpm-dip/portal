import type { QueryFilterStore } from '../../../src';
import {
    DQueryFilterBox,
    DQueryFilterContainer,
    useQueryFilterStore,
} from '../../../src';
import { describe, expect, it } from 'vitest';
import { defineComponent, h } from 'vue';
import type { App } from 'vue';
import { mountComponent } from '../../../src/testing';

const gender = [{ code: 'male' }];
const diagnosis = [{ code: 'C34' }];

const Host = defineComponent({
    setup() {
        const store = useQueryFilterStore();
        const section = (key: string) => h(DQueryFilterBox, {
            name: key,
            active: store.getItems(key).length > 0,
            onReset: () => store.setItems(key, []),
        }, { title: () => key, default: () => h('p', `${key} options`) });

        return () => h(DQueryFilterContainer, null, { default: () => [section('gender'), section('diagnosis')] });
    },
});

function mountContainer() {
    const { wrapper, pinia } = mountComponent(Host);
    const store: QueryFilterStore = useQueryFilterStore(pinia, wrapper.vm.$.appContext.app as App);
    const button = (text: string) => wrapper.findAll('button').find((el) => el.text() === text)!;

    return {
        wrapper, 
        store, 
        button, 
    };
}

describe('DQueryFilterContainer', () => {
    it('offers the reset only while a filter is set', async () => {
        const {
            wrapper, 
            store, 
            button, 
        } = mountContainer();

        expect(button('Zurücksetzen').attributes('disabled')).toBeDefined();

        store.setItems('gender', gender);
        await wrapper.vm.$nextTick();

        expect(button('Zurücksetzen').attributes('disabled')).toBeUndefined();
    });

    it('resets every section, and leaves applying it to the user', async () => {
        const {
            wrapper, 
            store, 
            button, 
        } = mountContainer();

        store.setItems('gender', gender);
        store.setItems('diagnosis', diagnosis);
        store.commit();
        await wrapper.vm.$nextTick();

        expect(button('Anwenden').attributes('disabled')).toBeDefined();

        await button('Zurücksetzen').trigger('click');

        expect(store.getItems('gender')).toEqual([]);
        expect(store.getItems('diagnosis')).toEqual([]);
        expect(store.dirty).toBe(true);

        await button('Anwenden').trigger('click');

        expect(store.dirty).toBe(false);
    });

    it('resets a single section', async () => {
        const { wrapper, store } = mountContainer();

        store.setItems('gender', gender);
        store.setItems('diagnosis', diagnosis);
        await wrapper.vm.$nextTick();

        await wrapper.find('button[aria-label="Filter zurücksetzen"]').trigger('click');

        expect(store.getItems('gender')).toEqual([]);
        expect(store.getItems('diagnosis')).toEqual(diagnosis);
    });

    it('expands a section from its header', async () => {
        const { wrapper } = mountContainer();
        const header = wrapper.find('button[aria-expanded]');
        const body = wrapper.find(`[id="${header.attributes('aria-controls')}"]`);

        expect(header.attributes('aria-expanded')).toBe('false');
        expect(body.attributes('style')).toContain('display: none');

        await header.trigger('click');

        expect(header.attributes('aria-expanded')).toBe('true');
        expect(body.attributes('style') ?? '').not.toContain('display: none');
    });
});

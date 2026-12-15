// @vitest-environment happy-dom
import {
    beforeEach,
    describe,
    expect,
    it,
} from 'vitest';
import { readRecentRealms, rememberRealms } from '../../core/recent-realms';

describe('recent realms', () => {
    beforeEach(() => localStorage.clear());

    it('keeps the last realm first, without duplicates and limited to five', () => {
        rememberRealms('user', 'a', 'b');
        rememberRealms('user', 'b', 'c');
        expect(readRecentRealms('user')).toEqual(['c', 'b', 'a']);

        rememberRealms('user', 'd', 'e', 'f');
        expect(readRecentRealms('user')).toEqual(['f', 'e', 'd', 'c', 'b']);
    });

    it('keeps the lists of two users apart', () => {
        rememberRealms('user', 'a');

        expect(readRecentRealms('other')).toEqual([]);
    });

    it('reads a broken entry as empty', () => {
        localStorage.setItem('dnpm:realms:recent:user', '{');

        expect(readRecentRealms('user')).toEqual([]);
    });
});

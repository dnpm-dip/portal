import { describe, expect, it } from 'vitest';
import type { Coding, CohortGroup, DistributionConceptsCount } from '../../../src';
import { buildCohortGroupRows, buildCohortGroups, countCohortGroups } from '../../../src';

const cohort = (code: string, display?: string) : Coding => ({
    code,
    ...(display ? { display } : {}),
    system: 'dnpm-dip/cohort',
});
const group = (code: string, display?: string) : Coding => ({
    code,
    ...(display ? { display } : {}),
    system: 'dnpm-dip/cohort-group',
});

function distribution(total: number, entries: [Coding, number][]) : DistributionConceptsCount<Coding> {
    return {
        total,
        elements: entries.map(([key, count]) => ({ key, value: { count, percent: count / total * 100 } })),
    };
}

const monies = cohort('monies-2017', 'Monies 2017');
const moniesEsm = cohort('monies-2017-esm', 'Monies 2017 (ESM)');
const yuen = cohort('yuen-2016', 'Yuen 2016');
const lirical = cohort('lirical-2020', 'LIRICAL (Robinson et al. 2020)');
const kaschta = cohort('kaschta-2025');

const denovo = group('denovo-db', 'denovo-db');
const msk = group('msk', 'MSK');

const groups : CohortGroup[] = [
    { group: denovo, cohorts: [monies, moniesEsm, yuen] },
    { group: group('lirical-2020', 'LIRICAL (Robinson et al. 2020)'), cohorts: [lirical] },
];

describe('buildCohortGroupRows', () => {
    it('should put the cohorts of a group under the group with the group counts', () => {
        const rows = buildCohortGroupRows(
            distribution(10, [[denovo, 5], [group('lirical-2020', 'LIRICAL (Robinson et al. 2020)'), 6]]),
            distribution(10, [[monies, 4], [moniesEsm, 3], [yuen, 1], [lirical, 6]]),
            groups,
        );

        expect(rows.map((row) => [row.coding.code, row.count, row.percent])).toEqual([
            ['lirical-2020', 6, 60],
            ['denovo-db', 5, 50],
        ]);
        expect(rows[1]!.children.map((child) => [child.coding.code, child.count])).toEqual([
            ['monies-2017', 4],
            ['monies-2017-esm', 3],
            ['yuen-2016', 1],
        ]);
        expect(rows[0]!.children.map((child) => child.coding.code)).toEqual(['lirical-2020']);
    });

    it('should keep every cohort of the group as member, also when it does not occur in the distribution', () => {
        const rows = buildCohortGroupRows(
            distribution(4, [[denovo, 4]]),
            distribution(4, [[monies, 4]]),
            groups,
        );

        expect(rows).toHaveLength(1);
        expect(rows[0]!.children.map((child) => child.coding.code)).toEqual(['monies-2017']);
        expect(rows[0]!.members.map((member) => member.code)).toEqual(['monies-2017', 'monies-2017-esm', 'yuen-2016']);
    });

    it('should order rows and cohorts by count, ties by display', () => {
        const rows = buildCohortGroupRows(
            distribution(10, [[msk, 3], [denovo, 3]]),
            distribution(10, [[yuen, 2], [monies, 2], [moniesEsm, 3], [cohort('msk-chord-2024', 'MSK-CHORD'), 3]]),
            [...groups, { group: msk, cohorts: [cohort('msk-chord-2024', 'MSK-CHORD')] }],
        );

        expect(rows.map((row) => row.coding.code)).toEqual(['denovo-db', 'msk']);
        expect(rows[0]!.children.map((child) => child.coding.code)).toEqual(['monies-2017-esm', 'monies-2017', 'yuen-2016']);
    });

    it('should make a cohort the mapping does not list a row of its own', () => {
        const rows = buildCohortGroupRows(
            distribution(10, [[denovo, 4]]),
            distribution(10, [[monies, 4], [kaschta, 2]]),
            groups,
        );

        expect(rows.map((row) => [row.coding, row.count, row.members])).toEqual([
            [denovo, 4, [monies, moniesEsm, yuen]],
            [kaschta, 2, [kaschta]],
        ]);
        expect(rows[1]!.children).toEqual([{
            coding: kaschta, 
            count: 2, 
            percent: 20, 
        }]);
    });

    it('should put an unlisted cohort into the group with its own code', () => {
        const own = group('kaschta-2025', 'Kaschta 2025');
        const rows = buildCohortGroupRows(
            distribution(10, [[own, 2]]),
            distribution(10, [[kaschta, 2]]),
            [],
        );

        expect(rows).toHaveLength(1);
        expect(rows[0]!.coding).toEqual(own);
        expect(rows[0]!.children.map((child) => child.coding)).toEqual([kaschta]);
        expect(rows[0]!.members).toEqual([kaschta]);
    });

    it.each([
        ['no group distribution', undefined, groups],
        ['no group mapping', distribution(10, [[denovo, 5]]), undefined],
    ])('should fall back to one row per cohort without %s', (_label, groupDistribution, mapping) => {
        const rows = buildCohortGroupRows(
            groupDistribution,
            distribution(10, [[kaschta, 1], [monies, 4], [lirical, 4]]),
            mapping,
        );

        expect(rows.map((row) => [row.coding.code, row.count, row.percent])).toEqual([
            ['lirical-2020', 4, 40],
            ['monies-2017', 4, 40],
            ['kaschta-2025', 1, 10],
        ]);
        expect(rows.every((row) => row.children.length === 1 && row.children[0]!.coding === row.coding)).toBe(true);
        expect(rows.map((row) => row.members)).toEqual([[lirical], [monies], [kaschta]]);
    });

    it('should return no rows for empty distributions', () => {
        expect(buildCohortGroupRows(distribution(0, []), distribution(0, []), [])).toEqual([]);
        expect(buildCohortGroupRows(undefined, distribution(0, []))).toEqual([]);
    });
});

describe('buildCohortGroups', () => {
    it('should group the given cohorts by the mapping, sorted by code', () => {
        expect(buildCohortGroups([yuen, lirical, monies], groups)).toEqual([
            { group: denovo, cohorts: [monies, yuen] },
            { group: groups[1]!.group, cohorts: [lirical] },
        ]);
    });

    it('should make every cohort its own group without a mapping', () => {
        expect(buildCohortGroups([lirical, kaschta])).toEqual([
            { group: kaschta, cohorts: [kaschta] },
            { group: lirical, cohorts: [lirical] },
        ]);
    });

    it('should make a cohort the mapping does not list its own group', () => {
        expect(buildCohortGroups([kaschta, moniesEsm], groups)).toEqual([
            { group: denovo, cohorts: [moniesEsm] },
            { group: kaschta, cohorts: [kaschta] },
        ]);
    });

    it('should list a cohort once', () => {
        expect(buildCohortGroups([monies, monies], groups)).toEqual([{ group: denovo, cohorts: [monies] }]);
    });
});

describe('countCohortGroups', () => {
    const cohortDistribution = distribution(10, [[monies, 4], [moniesEsm, 3], [lirical, 6]]);

    it('should count the groups of the group distribution', () => {
        expect(countCohortGroups({
            cohortDistribution,
            groupDistribution: distribution(10, [[denovo, 5], [groups[1]!.group, 6]]),
            groups,
        })).toBe(2);
    });

    it('should be undefined when the groups come without group distribution', () => {
        const summary = { cohortDistribution, groups };

        expect(countCohortGroups(summary)).toBeUndefined();
    });

    it('should be undefined when every cohort is a group of its own', () => {
        expect(countCohortGroups({
            cohortDistribution,
            groupDistribution: distribution(10, [[group('monies-2017'), 4], [group('monies-2017-esm'), 3], [group('lirical-2020'), 6]]),
        })).toBeUndefined();
    });

    it('should be undefined without group fields', () => {
        expect(countCohortGroups({ cohortDistribution })).toBeUndefined();
    });
});

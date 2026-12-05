import {
    Suspense,
    defineComponent,
    h,
    nextTick,
} from 'vue';
import { DOMWrapper, flushPromises } from '@vue/test-utils';
import {
    describe,
    expect,
    it,
    vi,
} from 'vitest';
import { fakeResponse } from '@dnpm-dip/http-kit/testing';
import { DFact } from '@dnpm-dip/vue';
import DSimilarityStatusBar from '../../../../vue/src/components/similarity/DSimilarityStatusBar.vue';
import RSimilarityPatientSummary from '../../../src/runtime/components/core/similarity/RSimilarityPatientSummary.vue';
import RSimilarityOverview from '../../../src/runtime/components/core/similarity/RSimilarityOverview.vue';
import RQueryPatientMatch from '../../../src/runtime/components/core/RQueryPatientMatch.vue';
import SimilarityPage from '../../../src/runtime/pages/similarity/[patientId].vue';
import PatientPage from '../../../src/runtime/pages/query/[id]/patients/[patientId].vue';
import config from '@similarity-fixtures/rd-config.json';
import patient from '@similarity-fixtures/rd-index-patient.json';
import explanation from '@similarity-fixtures/rd-explanation-result.json';
import result from '@similarity-fixtures/rd-search-result.json';
import { mountModuleComponent } from '../../utils';
import * as nuxt from '../../utils/nuxt';

describe('RD patient summaries', () => {
    it.each([404, 500])('should keep the named page header and back link through configuration status %s', async (status) => {
        const { wrapper } = mountModuleComponent(SimilarityPage, {}, { 'GET /rd/similarity/config': () => fakeResponse(status) });

        expect(wrapper.get('h1').text()).toBe('Ähnliche Patienten');
        expect(wrapper.get('a[aria-label="Zur Suche"]').attributes('href')).toBe('/rd');
        await flushPromises();
        expect(wrapper.get('h1').text()).toBe('Ähnliche Patienten');
        expect(wrapper.get('a[aria-label="Zur Suche"]').attributes('href')).toBe('/rd');
        expect(wrapper.get('main').attributes('aria-labelledby')).toBe(wrapper.get('h1').attributes('id'));
        expect(wrapper.get(status === 404 ? '[role=status]' : '[role=alert]').text()).toContain('Die Suche nach ähnlichen Patienten');
        wrapper.unmount();
    });

    it('should pair every full patient fact in one comparison row', () => {
        const candidate = result.results[0].summary;
        const indexFacts = mountModuleComponent(RSimilarityPatientSummary, { summary: patient.patient }).wrapper;
        const candidateFacts = mountModuleComponent(RSimilarityPatientSummary, { summary: candidate }).wrapper;
        const { wrapper } = mountModuleComponent(RSimilarityPatientSummary, {
            summary: patient.patient,
            candidate,
            variant: 'compare',
        });
        const rows = wrapper.findAll('[role=row]');

        expect(rows).toHaveLength(7);

        indexFacts.findAllComponents(DFact).forEach((fact, index) => {
            const label = fact.props('label');
            const row = rows.find((entry) => entry.get('[role=rowheader]').text() === label)!;
            const cells = row.findAll('[role=cell]');

            expect(rows.filter((entry) => entry.get('[role=rowheader]').text() === label)).toHaveLength(1);
            expect(cells).toHaveLength(2);
            expect(cells[0].text().replace(/\s+/g, ' ')).toBe(fact.findAll('span').at(-1)!.text().replace(/\s+/g, ' '));
            expect(cells[1].text().replace(/\s+/g, ' ')).toBe(candidateFacts.findAllComponents(DFact)[index].findAll('span').at(-1)!.text().replace(/\s+/g, ' '));
        });
    });

    it('should use the first diagnosis when no Orphanet diagnosis is available', () => {
        const summary = {
            ...patient.patient,
            diagnoses: [{
                system: 'ICD10GM',
                code: 'G40.9',
                display: 'Epilepsie',
            }],
        };
        const { wrapper } = mountModuleComponent(RSimilarityPatientSummary, { summary, variant: 'compact' });

        expect(wrapper.text()).toContain('G40.9 Epilepsie');
        expect(wrapper.text()).not.toContain('ORPHA:G40.9');
        wrapper.unmount();
    });
    it.each([patient.patient, ...result.results.map((row) => row.summary)])('renders contract summaries', (summary) => {
        const { wrapper } = mountModuleComponent(RSimilarityPatientSummary, { summary });

        expect(wrapper.text()).toContain(summary.sex.display);
        expect(wrapper.text()).toContain(summary.vitalStatus.display);
        expect(wrapper.text()).toContain(summary.ageBand);
        expect(wrapper.text()).toContain(summary.verificationStatus.display);

        for (const diagnosis of summary.diagnoses) {
            expect(wrapper.text()).toContain(`${diagnosis.system === 'ORPHANET' ? 'Orphanet' : 'ICD-10-GM'}: ${diagnosis.code} – ${diagnosis.display}`);
        }

        for (const gene of summary.genes) {
            expect(wrapper.text()).toContain(gene);
        }
    });

    it('renders nullable members and several diagnoses', () => {
        const summary = {
            ...patient.patient,
            ageBand: null,
            managingSite: 'Standort A',
            verificationStatus: null,
            genes: null,
            diagnoses: [...patient.patient.diagnoses, {
                system: 'ORPHANET',
                code: 'ORPHA:1',
                display: 'Zweite Diagnose',
            }],
        };
        const { wrapper } = mountModuleComponent(RSimilarityPatientSummary, { summary });

        expect(wrapper.text()).toContain('Standort A');
        expect(wrapper.text()).toContain('Zweite Diagnose');

        const facts = Object.fromEntries(wrapper.findAllComponents(DFact).map((fact) => [fact.props('label'), fact.find('.text-sm').text()]));

        expect(facts).toMatchObject({
            Altersgruppe: '–',
            Standort: 'Standort A',
            Verifikationsstatus: '–',
            Gene: '–',
        });
    });

    it.each([
        ['ageBand', 'Altersgruppe'],
        ['managingSite', 'Standort'],
        ['verificationStatus', 'Verifikationsstatus'],
        ['diagnoses', 'Diagnosen'],
        ['genes', 'Gene'],
    ])('renders the placeholder for the individual null fact %s', (field, label) => {
        const { wrapper } = mountModuleComponent(RSimilarityPatientSummary, { summary: { ...patient.patient, [field]: null } });
        const fact = wrapper.findAllComponents(DFact).find((item) => item.props('label') === label)!;

        expect(fact.find('.text-sm').text()).toBe('–');
    });

    it.each([
        ['ORPHANET', 'Orphanet'],
        ['ICD10GM', 'ICD-10-GM'],
        ['ALPHA_ID_SE', 'Alpha-ID-SE'],
    ])('renders the readable diagnosis system %s', (system, name) => {
        const { wrapper } = mountModuleComponent(RSimilarityPatientSummary, {
            summary: {
                ...patient.patient,
                diagnoses: [{
                    system,
                    code: 'code',
                    display: 'Diagnose',
                }],
            },
        });

        expect(wrapper.text()).toContain(`${name}: code – Diagnose`);
    });

    it('shows a neutral placeholder for invalid data', () => {
        const { wrapper } = mountModuleComponent(RSimilarityPatientSummary, { summary: { sex: 'invalid' } });

        expect(wrapper.text()).toBe('Zusammenfassung nicht verfügbar');
        expect(wrapper.get('p').attributes('role')).toBeUndefined();
    });

    it('renders null diagnosis and gene lists as placeholders', () => {
        const { wrapper } = mountModuleComponent(RSimilarityPatientSummary, {
            summary: {
                ...patient.patient,
                diagnoses: null,
                genes: null,
            },
        });

        expect(wrapper.text()).toContain('Diagnosen–');
        expect(wrapper.text()).toContain('Gene–');
    });
});

describe('RD similarity return navigation', () => {
    it.each([
        ['/rd/query/q/patients/P', 'Zum Patienten'],
        ['/rd/query/q/patients', 'Zur Trefferliste'],
        [undefined, 'Zur Suche'],
    ])('should render the workspace back link for %s', async (from, label) => {
        const route = vi.spyOn(nuxt, 'useRoute').mockReturnValue({ params: { patientId: 'RD-Q1' }, query: { from } } as never);

        try {
            const { wrapper } = mountModuleComponent(SimilarityPage, {}, {
                'GET /rd/similarity/config': () => config,
                'GET /rd/similarity/patients/RD-Q1': () => patient,
                'POST /rd/similarity/searches': () => result,
            });

            await flushPromises();

            const link = wrapper.findAll('a[href]').find((node) => node.text().includes(label))!;

            expect(link.exists()).toBe(true);
            expect(link.attributes('href')).toBe(from ?? '/rd');
            wrapper.unmount();
        } finally {
            route.mockRestore();
        }
    });
    it.each([
        [undefined, '/rd', 'Zur Suche'],
        ['/rd/query/q', '/rd/query/q', 'Zur Suche'],
        ['/rd/query/q/patients', '/rd/query/q/patients', 'Zur Trefferliste'],
        // eslint-disable-next-line no-script-url
        ['javascript:alert(1)', '/rd', 'Zur Suche'],
        ['data:text/html,test', '/rd', 'Zur Suche'],
        ['//outside.test/rd/query/q', '/rd', 'Zur Suche'],
        ['/\\outside.test/rd/query/q', '/rd', 'Zur Suche'],
        ['\\\\outside.test/rd/query/q', '/rd', 'Zur Suche'],
        ['/rd/query/q/patients/P', '/rd/query/q/patients/P', 'Zum Patienten'],
        ['/rd/query/../query/q/patients/P', '/rd/query/q/patients/P', 'Zum Patienten'],
        ['/rd/query/../../logout', '/rd', 'Zur Suche'],
        ['/rd/query/%2e%2e/%2e%2e/logout', '/rd', 'Zur Suche'],
        ['https://outside.test/rd/query/q', '/rd', 'Zur Suche'],
        ['/mtb/query/q', '/rd', 'Zur Suche'],
    ])('should normalise the return path %s and label its destination', async (from, destination, label) => {
        const route = vi.spyOn(nuxt, 'useRoute').mockReturnValue({ params: { patientId: 'RD-Q1' }, query: { from } } as never);

        try {
            const { wrapper } = mountModuleComponent(SimilarityPage, {}, { 'GET /rd/similarity/config': () => fakeResponse(404) });

            await flushPromises();

            const link = wrapper.findAll('a[href]').find((node) => node.text().includes(label))!;

            expect(link.exists()).toBe(true);
            expect(link.attributes('href')).toBe(destination);
            wrapper.unmount();
        } finally {
            route.mockRestore();
        }
    });
});

describe.each([result])('G1.9 RD overview', (fixture) => {
    it('renders counts from the overview rather than returned rows', () => {
        const { wrapper } = mountModuleComponent(RSimilarityOverview, { overview: fixture.overview, counts: fixture.counts });

        expect(wrapper.text()).toContain('Treffer1');
        expect(wrapper.text()).toContain('Bestätigt1');
        expect(wrapper.text()).toContain('Teilweise bestätigt0');
        expect(wrapper.text()).toContain('Vorläufig0');
        expect(wrapper.text()).toContain('Nicht bestätigt0');
        expect(wrapper.text()).toContain('ORPHA:33069 – Dravet-Syndrom: 1');
        expect(wrapper.text()).toContain('SCN1A: 1');

        const labels = wrapper.findAllComponents(DFact).map((fact) => fact.props('label'));

        expect(labels).not.toContain('Geprüft');
        expect(labels).not.toContain('Geeignet');
        expect(labels).not.toContain('Zurückgegeben');
    });

    it.each(['full', 'compact'] as const)('P1-9 renders the empty state for zero hits in the %s overview', (variant) => {
        const { wrapper } = mountModuleComponent(RSimilarityOverview, {
            overview: { ...fixture.overview, hits: 0 },
            counts: fixture.counts,
            variant,
        });

        expect(wrapper.get('[role="status"]').text()).toBe('Kein Fall erreicht die Trefferschwelle.');
        expect(wrapper.find('[role="group"][aria-label="Trefferübersicht"]').exists()).toBe(false);
        expect(wrapper.find('[title]').exists()).toBe(false);
        wrapper.unmount();
    });

    it('hides overview details and shows unknown counts for a null overview', () => {
        const counts = {
            ...fixture.counts,
            eligible: null,
            byLabel: null,
        };
        const { wrapper } = mountModuleComponent(RSimilarityOverview, { overview: null, counts });
        const status = mountModuleComponent(DSimilarityStatusBar, {
            counts,
            descriptor: config.metrics[0],
            warnings: [],
        });

        expect(wrapper.text()).toBe('');
        expect(wrapper.find('[role="group"][aria-label="Trefferübersicht"]').exists()).toBe(false);
        expect(status.wrapper.text()).not.toContain('davon');
        expect(status.wrapper.text()).not.toContain('–');
    });
});

describe.each(['match', 'record'])('G1.10 RD entry button in %s', (surface) => {
    it.each([
        {
            site: 'site-a',
            status: 200,
            visible: true,
        },
        {
            site: undefined,
            status: 200,
            visible: true,
        },
        {
            site: 'site-b',
            status: 200,
            visible: false,
        },
        {
            site: 'site-a',
            status: 404,
            visible: false,
        },
        {
            site: 'site-a',
            status: 403,
            visible: false,
        },
    ])('site $site, config $status → visible $visible', async ({
        site,
        status,
        visible,
    }) => {
        const matchProps = {
            queryId: 'q-1',
            index: 0,
            entity: {
                id: 'RD-Q1',
                age: { value: 4, unit: 'Years' },
                gender: { code: 'female', display: 'Weiblich' },
                vitalStatus: { code: 'alive', display: 'Lebend' },
                managingSite: site ? { code: site } : undefined,
            },
        };
        const component = surface === 'match' ? RQueryPatientMatch : defineComponent({ setup: () => () => h(Suspense, null, { default: () => h(PatientPage, { entity: { id: 'q-1' } }) }) });
        const { wrapper } = mountModuleComponent(component, surface === 'match' ? matchProps : {}, {
            'GET /rd/queries/:id/patient-record/:patientId': () => ({ patient: matchProps.entity }),
            'GET /rd/similarity/config': () => (status === 200 ? config : fakeResponse(status, {})),
            'GET /rd/sites': () => ({ local: { code: 'site-a' }, others: [] }),
        });

        await flushPromises();
        expect(wrapper.text().includes('Ähnliche Patienten')).toBe(visible);

        if (surface === 'record') {
            const back = wrapper.find('a[href="/rd/query/q-1/patients"]');

            expect(back.text()).toContain('Zu den Patienten');
        }

        if (visible) {
            const link = wrapper.findAll('a[href]').find((node) => node.text() === 'Ähnliche Patienten');

            expect(link?.exists()).toBe(true);
            expect(link!.attributes('href')).toBe(`/rd/similarity/RD-Q1?from=${encodeURIComponent('/rd/query/q-1/patients/RD-Q1')}`);
        }

        wrapper.unmount();
    });
});

describe('RD similarity page', () => {
    it('passes a server-selected preset through to the first search', async () => {
        const preset = { ...config.metrics[0].presets[0], id: 'SERVER-PRESET' };
        const { wrapper, client } = mountModuleComponent(SimilarityPage, {}, {
            'GET /rd/similarity/config': () => ({
                ...config,
                metrics: [{ ...config.metrics[0], presets: [...config.metrics[0].presets, preset] }],
            }),
            'GET /rd/similarity/patients/:id': () => ({ ...patient, defaultPreset: preset.id }),
            'POST /rd/similarity/searches': () => result,
            'POST /rd/similarity/explanations': () => explanation,
        });

        await flushPromises();
        expect(client.requests.filter((request) => request.method === 'POST')).toHaveLength(1);
        expect(client.requests.find((request) => request.method === 'POST')?.body).toMatchObject({ preset: preset.id });
        wrapper.unmount();
    });

    it('renders workspace patient, row summary and overview slots with the default fixtures', async () => {
        const { wrapper, client } = mountModuleComponent(SimilarityPage, {}, {
            'GET /rd/similarity/config': () => config,
            'GET /rd/similarity/patients/:id': () => patient,
            'POST /rd/similarity/searches': () => result,
            'POST /rd/similarity/explanations': () => explanation,
        });

        await flushPromises();
        expect(wrapper.findAll('[role="group"][aria-label="Patientenzusammenfassung"]')).toHaveLength(1 + result.results.length);
        expect(wrapper.find('[data-testid="rd-similarity-overview"]').text()).toContain('Dravet-Syndrom');
        expect(wrapper.text()).toContain('SCN1A');
        expect(client.requests.filter((request) => request.method === 'POST')).toHaveLength(1);
        expect(client.requests.filter((request) => request.url.endsWith('/similarity/config'))).toHaveLength(1);
        expect(client.requests.find((request) => request.method === 'POST')?.body).toMatchObject({ preset: patient.defaultPreset });
        await wrapper.findAll('button').filter((button) => button.text() === 'Vergleichen')[result.results.findIndex((row) => row.patientId === explanation.row.patientId)].trigger('click');
        await flushPromises();
        expect(client.requests.at(-1)?.url).toContain('/rd/similarity/explanations');

        const dialog = new DOMWrapper(document.body).get('[role="dialog"][aria-label="Patientenvergleich"]');

        expect(dialog.get('[aria-busy]').attributes('aria-busy')).toBe('false');
        wrapper.unmount();
    });

    it('should recover the workspace through the retry button after a failed probe', async () => {
        let attempts = 0;
        const { wrapper, client } = mountModuleComponent(SimilarityPage, {}, {
            'GET /rd/similarity/config': () => (++attempts <= 1 ? fakeResponse(500) : config),
            'GET /rd/similarity/patients/RD-Q1': () => patient,
            'POST /rd/similarity/searches': () => result,
        });

        await flushPromises();
        expect(wrapper.text()).toContain('gerade nicht erreichbar');
        expect(client.requests).toHaveLength(1);
        await wrapper.findAll('button').find((button) => button.text() === 'Erneut versuchen')!.trigger('click');
        await flushPromises();
        expect(wrapper.text()).not.toContain('gerade nicht erreichbar');
        expect(client.requests.filter((request) => request.url.endsWith('/similarity/config'))).toHaveLength(2);
        expect(client.requests).toHaveLength(4);
        wrapper.unmount();
    });

    it.each([
        {
            status: 500,
            message: 'Die Suche nach ähnlichen Patienten ist gerade nicht erreichbar.',
            requests: 1,
        },
        {
            status: 403,
            message: 'Die Suche nach ähnlichen Patienten ist an diesem Standort nicht freigeschaltet.',
            requests: 1,
        },
    ])('reports config $status through the appropriate page or workspace state', async ({
        status,
        message,
        requests,
    }) => {
        const { wrapper, client } = mountModuleComponent(SimilarityPage, {}, { 'GET /rd/similarity/config': () => fakeResponse(status, {}) });

        await flushPromises();
        expect(wrapper.text()).toContain(message);

        expect(client.requests).toHaveLength(requests);
        wrapper.unmount();
    });

    it('shows unavailability on config 404 without loading the workspace', async () => {
        const { wrapper, client } = mountModuleComponent(SimilarityPage, {}, { 'GET /rd/similarity/config': () => fakeResponse(404, {}) });

        await flushPromises();
        expect(wrapper.text()).toContain('Die Suche nach ähnlichen Patienten ist an diesem Standort nicht freigeschaltet.');
        expect(client.requests).toHaveLength(1);
        wrapper.unmount();
    });
});

it.each([patient.patient, ...result.results.map((row) => row.summary), {
    ...patient.patient,
    ageBand: null,
    managingSite: null,
    verificationStatus: null,
    diagnoses: null,
    genes: null,
}])('should preserve every fact in compact summaries %#', (summary) => {
    const compact = mountModuleComponent(RSimilarityPatientSummary, { summary, variant: 'compact' }).wrapper;

    const diagnosis = summary.diagnoses?.find((d) => d.system === 'ORPHANET') ?? summary.diagnoses?.[0];

    let diagnosisCode = '–';

    if (diagnosis) {
        diagnosisCode = diagnosis.system === 'ORPHANET' ? `ORPHA:${diagnosis.code.replace('ORPHA:', '')}` : diagnosis.code;
    }

    expect(compact.text().startsWith(diagnosisCode)).toBe(true);
    expect(compact.text()).toContain(`Gene: ${summary.genes?.join(', ') || '–'}`);
    expect(compact.get('p').attributes('title')).toContain(compact.text());
});
it.each([result.overview, {
    ...result.overview,
    byVerificationStatus: null,
    topDiagnoses: null,
    topGenes: null,
}])('compact RD overview preserves every full fact %#', (overview) => {
    const full = mountModuleComponent(RSimilarityOverview, { overview, counts: result.counts }).wrapper;
    const compact = mountModuleComponent(RSimilarityOverview, {
        overview,
        counts: result.counts,
        variant: 'compact',
    }).wrapper;

    for (const fact of full.findAllComponents(DFact)) {
        if (fact.findAll('dd, li').length || fact.props('label') === 'Treffer') {
            expect(compact.text()).toContain(`${fact.props('label')}:`);
        }

        for (const value of fact.findAll('dd, li')) {
            expect(compact.text()).toContain(value.text());
        }
    }

    if (!overview.byVerificationStatus) {
        expect(compact.text()).not.toContain('Verifikationsstatus:');
    }

    if (!overview.topDiagnoses) {
        expect(compact.text()).not.toContain('Häufigste Diagnosen:');
    }

    if (!overview.topGenes) {
        expect(compact.text()).not.toContain('Häufigste Gene:');
    }
});

it('should preserve the main landmark and announce only loading text', async () => {
    const { wrapper, client } = mountModuleComponent(SimilarityPage, {}, { 'GET /rd/similarity/config': () => fakeResponse(403) });

    await nextTick();

    const status = wrapper.get('[role="status"]');

    expect(status.text()).toContain('Ähnliche Patienten werden gesucht …');
    expect(wrapper.get('main h1').text()).toBe('Ähnliche Patienten');
    expect(status.find('h1').exists()).toBe(false);
    expect(wrapper.findAll('main')).toHaveLength(1);
    await flushPromises();
    expect(wrapper.get('main').attributes('role')).toBeUndefined();
    expect(wrapper.get('[role="status"]').text()).toContain('an diesem Standort nicht freigeschaltet.');
    expect(wrapper.get('main h1').text()).toBe('Ähnliche Patienten');
    expect(status.find('h1').exists()).toBe(false);
    expect(client.requests).toHaveLength(1);
    wrapper.unmount();
});

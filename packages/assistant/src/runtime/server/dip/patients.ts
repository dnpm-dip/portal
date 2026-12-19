import type { UseCase } from '../../shared/types';

/* Compact, model-facing summaries of single patient records (care mode only). */

type Json = Record<string, any>;

const MAX_ITEMS = 30;
const MAX_NOTE = 300;

// Crockford base32: no I, L, O, U. Same as the gateway's PatientDirectory.shortId.
const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const encoder = new TextEncoder();

/** 6-character short code of a pseudonym: FNV-1a (32 bit) over the lower-cased UTF-8 bytes, folded to 30 bits. */
export function shortId(pseudonym: string): string {
    let hash = 0x811c9dc5;

    for (const byte of encoder.encode(pseudonym.toLowerCase())) {
        hash = Math.imul(hash ^ byte, 0x01000193) >>> 0;
    }

    const bits = (hash ^ (hash >>> 30)) & 0x3fffffff;
    let code = '';

    for (let shift = 25; shift >= 0; shift -= 5) {
        code += ALPHABET[(bits >>> shift) & 31];
    }

    return code;
}

/** `display (code)`, or the code alone. */
export function coding(value: Json | undefined | null): string | undefined {
    if (!value || typeof value !== 'object') {
        return undefined;
    }

    if (value.display && value.code && value.display !== value.code) {
        return `${value.display} (${value.code})`;
    }

    return value.display ?? value.code;
}

/** Display text alone (sex, vital status), or the code. */
export function label(value: Json | string | undefined | null): string | undefined {
    return value && typeof value === 'object' ? value.display ?? value.code : value ?? undefined;
}

function list<T>(items: T[] | undefined | null, map: (item: T) => unknown): unknown[] | undefined {
    if (!Array.isArray(items) || items.length === 0) {
        return undefined;
    }

    const mapped = items.slice(0, MAX_ITEMS).map(map).filter((item) => item !== undefined && item !== '');

    if (items.length > MAX_ITEMS) {
        mapped.push(`… ${items.length - MAX_ITEMS} more`);
    }

    return mapped.length > 0 ? mapped : undefined;
}

function note(text: unknown): string | undefined {
    return typeof text === 'string' && text ? text.slice(0, MAX_NOTE) : undefined;
}

function latest(history: { history?: Json[] } | undefined | null): Json | undefined {
    const items = history?.history;

    return Array.isArray(items) && items.length > 0 ? items[items.length - 1] : undefined;
}

/** Drops null, undefined, empty arrays and empty objects, so absent sections cost no tokens. */
export function prune<T>(value: T): T {
    if (Array.isArray(value)) {
        return value.map(prune).filter((item) => item !== undefined) as T;
    }

    if (value && typeof value === 'object') {
        const out: Json = {};

        for (const [key, item] of Object.entries(value)) {
            const pruned = prune(item);

            if (pruned === undefined || pruned === null || (Array.isArray(pruned) && pruned.length === 0) ||
                (typeof pruned === 'object' && !Array.isArray(pruned) && Object.keys(pruned).length === 0)) {
                continue;
            }

            out[key] = pruned;
        }

        return out as T;
    }

    return value;
}

function patientFacts(patient: Json | undefined) {
    return {
        sex: label(patient?.gender),
        age: patient?.age?.value,
        vitalStatus: label(patient?.vitalStatus),
        dateOfDeath: patient?.dateOfDeath,
    };
}

function geneNames(genes: Json[] | undefined): string | undefined {
    return Array.isArray(genes) ? genes.map((gene) => gene.display ?? gene.code).join('/') : undefined;
}

function fusion(item: Json): string {
    const five = item.fusionPartner5prime?.gene ?? item.fusionPartner5pr?.gene;
    const three = item.fusionPartner3prime?.gene ?? item.fusionPartner3pr?.gene;

    return [five?.display ?? five?.code, three?.display ?? three?.code].filter(Boolean).join('::') || 'fusion';
}

function mtbSummary(record: Json) {
    return {
        demographics: patientFacts(record.patient),
        diagnoses: list(record.diagnoses, (d: Json) => ({
            code: coding(d.code),
            main: latest(d.type)?.value?.code === 'main' || undefined,
            recordedOn: d.recordedOn,
            topography: coding(d.topography),
            grading: latest(d.grading)?.codes?.map((c: Json) => c.display ?? c.code).join(', '),
            staging: latest(d.staging)?.otherClassifications?.map((c: Json) => c.display ?? c.code).join(', '),
            guidelineTreatmentStatus: coding(d.guidelineTreatmentStatus),
            notes: list(d.notes, note),
        })),
        performanceStatus: list(record.performanceStatus, (p: Json) => `${coding(p.value)} (${p.effectiveDate ?? ''})`),
        histology: list(record.histologyReports, (h: Json) => ({
            issuedOn: h.issuedOn,
            morphology: coding(h.results?.tumorMorphology?.value),
            tumorCellContent: h.results?.tumorCellContent?.value,
        })),
        ihc: list(record.ihcReports, (r: Json) => ({
            issuedOn: r.issuedOn,
            proteins: list(r.results?.proteinExpression, (p: Json) => `${coding(p.protein)}: ${coding(p.value) ?? ''}`),
        })),
        msi: list(record.msiFindings, (m: Json) => `${coding(m.interpretation) ?? m.value} (${coding(m.method) ?? ''})`),
        ngs: list(record.ngsReports, (r: Json) => {
            const results = r.results ?? {};

            return {
                issuedOn: r.issuedOn,
                type: coding(r.type),
                tmb: results.tmb ? `${results.tmb.value?.value ?? ''} mut/Mb ${coding(results.tmb.interpretation) ?? ''}`.trim() : undefined,
                hrdScore: results.hrdScore?.value,
                brcaness: results.brcaness?.value,
                snv: list(results.simpleVariants, (v: Json) => {
                    const change = v.proteinChange?.display ?? v.proteinChange ?? v.dnaChange?.display ?? v.dnaChange;
                    const vaf = typeof v.allelicFrequency === 'number' ? ` VAF ${v.allelicFrequency}` : '';

                    return `${v.gene?.display ?? v.gene?.code} ${typeof change === 'string' ? change : ''}${vaf}`.trim();
                }),
                cnv: list(results.copyNumberVariants, (v: Json) => `${geneNames(v.reportedAffectedGenes) ?? ''} ${coding(v.type) ?? ''}${
                    typeof v.totalCopyNumber === 'number' ? ` CN ${v.totalCopyNumber}` : ''}`.trim()),
                fusions: list([...results.dnaFusions ?? [], ...results.rnaFusions ?? []], fusion),
            };
        }),
        carePlans: list(record.carePlans, (c: Json) => ({
            issuedOn: c.issuedOn,
            board: coding(c.boardType),
            noTarget: coding(c.noSequencingPerformedReason) ?? coding(c.statusReason),
            medications: list(c.medicationRecommendations, (m: Json) => ({
                priority: m.priority?.code,
                drugs: m.medication?.map((d: Json) => coding(d)).join(' + '),
                evidence: m.levelOfEvidence?.grading?.code,
                variants: list(m.supportingVariants, (v: Json) => v.display ?? v.gene?.display),
            })),
            studies: list(c.studyEnrollmentRecommendations, (s: Json) => list(s.study, (st: Json) => st.display ?? st.id)?.join(', ')),
            procedures: list(c.procedureRecommendations, (p: Json) => coding(p.code)),
            geneticCounseling: c.geneticCounselingRecommendation ? coding(c.geneticCounselingRecommendation.reason) ?? true : undefined,
            notes: list(c.notes, note),
        })),
        guidelineTherapies: list(record.guidelineTherapies, (t: Json) => ({
            line: t.therapyLine,
            drugs: t.medication?.map((d: Json) => coding(d)).join(' + '),
            period: t.period,
        })),
        systemicTherapies: list(record.systemicTherapies, (h: Json) => {
            const t = h.history?.[0] ?? h;

            return {
                line: t.therapyLine,
                drugs: t.medication?.map((d: Json) => coding(d)).join(' + '),
                status: coding(t.status),
                period: t.period,
            };
        }),
        responses: list(record.responses, (r: Json) => `${coding(r.value)} (${r.effectiveDate ?? ''})`),
        studyInclusions: list(record.studyInclusions, (s: Json) => s.study?.display ?? s.study?.id),
        followUps: list(record.followUps, (f: Json) => f.date),
    };
}

function rdSummary(record: Json) {
    return {
        demographics: patientFacts(record.patient),
        diagnoses: list(record.diagnoses, (d: Json) => ({
            codes: list(d.codes, (c: Json) => coding(c)),
            verificationStatus: coding(d.verificationStatus),
            recordedOn: d.recordedOn,
            missingCodeReason: coding(d.missingCodeReason),
            notes: list(d.notes, note),
        })),
        hpoTerms: list(record.hpoTerms, (h: Json) => coding(h.value)),
        gmfcs: list(record.gmfcsStatus, (g: Json) => coding(g.value)),
        ngs: list(record.ngsReports, (r: Json) => {
            const results = r.results ?? {};
            const variant = (v: Json) => prune({
                genes: geneNames(v.genes),
                cDNA: v.cDNAChange,
                protein: v.proteinChange,
                acmgClass: v.acmgClass?.code,
                zygosity: v.zygosity?.code,
                significance: v.significance?.code,
                inheritance: v.modeOfInheritance?.code,
            });

            return {
                issuedOn: r.issuedOn,
                type: coding(r.type),
                conclusion: coding(r.conclusion),
                smallVariants: list(results.smallVariants, variant),
                copyNumberVariants: list(results.copyNumberVariants, variant),
                structuralVariants: list(results.structuralVariants, variant),
            };
        }),
        carePlans: list(record.carePlans, (c: Json) => ({
            issuedOn: c.issuedOn,
            board: coding(c.boardType),
            therapies: list(c.therapyRecommendations, (t: Json) => coding(t.category) ?? coding(t.type)),
            studies: list(c.studyEnrollmentRecommendations, (s: Json) => list(s.study, (st: Json) => st.display ?? st.id)?.join(', ')),
            geneticCounseling: c.geneticCounselingRecommended,
            reevaluation: c.reevaluationRecommended,
            notes: list(c.notes, note),
        })),
        therapies: list(record.therapies, (t: Json) => {
            const item = t.history?.[0] ?? t;

            return coding(item.category) ?? coding(item.type) ?? item.medication?.map((d: Json) => coding(d)).join(' + ');
        }),
    };
}

/** A compact clinical summary of a DIP patient record, without ids, systems or the pseudonym. */
export function summarizeRecord(useCase: UseCase, record: Json): Json {
    return prune(useCase === 'mtb' ? mtbSummary(record) : rdSummary(record));
}

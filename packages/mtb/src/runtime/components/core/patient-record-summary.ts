import type { Coding } from '@dnpm-dip/http-kit';
import type {
    NGSReportCNV,
    NGSReportSNV,
    PatientRecord,
    SomaticNGSReport,
} from '../../domains';

type Diagnosis = NonNullable<PatientRecord['diagnoses']>[number];

const DIAGNOSIS_TYPES: Record<string, string> = {
    main: 'Hauptdiagnose',
    secondary: 'Nebendiagnose',
    metachronous: 'Metachrone Diagnose',
    reclassification: 'Reklassifikation',
};

const CNV_TYPES: Record<string, string> = {
    'high-level-gain': 'Amplifikation',
    'low-level-gain': 'Zugewinn',
    loss: 'Verlust',
};

export function diagnosisTypeText(value: Coding): string {
    return DIAGNOSIS_TYPES[value.code] ?? value.display ?? value.code;
}

function codingText(value?: Coding): string {
    return value ? value.display || value.code : '';
}

export function findMainDiagnosis(record: PatientRecord): Diagnosis | undefined {
    const diagnoses = record.diagnoses ?? [];

    return diagnoses.find((item) => item.type?.history?.[0]?.value.code === 'main') ?? diagnoses[0];
}

function snvText(item: NGSReportSNV): string {
    return [codingText(item.gene), item.proteinChange || item.dnaChange].filter(Boolean).join(' ');
}

function cnvTexts(item: NGSReportCNV): string[] {
    const type = CNV_TYPES[item.type?.code] ?? codingText(item.type);

    return (item.reportedAffectedGenes ?? []).map((gene) => [codingText(gene), type].filter(Boolean).join(' '));
}

function fusionText(item: { fusionPartner5prime: { gene: Coding }, fusionPartner3prime: { gene: Coding } }): string {
    return `${codingText(item.fusionPartner5prime.gene)}::${codingText(item.fusionPartner3prime.gene)}`;
}

function sortedReports(record: PatientRecord): SomaticNGSReport[] {
    return [...(record.ngsReports ?? [])].sort((a, b) => (b.issuedOn ?? '').localeCompare(a.issuedOn ?? ''));
}

/** Reported alterations of all NGS reports, newest report first: fusions, then SNVs, then CNVs. */
export function collectFindings(record: PatientRecord): string[] {
    const output: string[] = [];

    for (const report of sortedReports(record)) {
        const { results } = report;

        if (!results) {
            continue;
        }

        output.push(
            ...(results.dnaFusions ?? []).map(fusionText),
            ...(results.rnaFusions ?? []).map(fusionText),
            ...(results.simpleVariants ?? []).map(snvText),
            ...(results.copyNumberVariants ?? []).flatMap(cnvTexts),
        );
    }

    return [...new Set(output.filter(Boolean))];
}

export function tmbText(record: PatientRecord): string | undefined {
    const tmb = sortedReports(record).find((report) => report.results?.tmb)?.results.tmb;

    if (!tmb) {
        return undefined;
    }

    const value = tmb.value.value.toLocaleString('de-DE', { maximumFractionDigits: 1 });
    const unit = tmb.value.unit ? ` ${tmb.value.unit}` : '';
    const interpretation = tmb.interpretation ? ` (${codingText(tmb.interpretation)})` : '';

    return `TMB ${value}${unit}${interpretation}`;
}

export function lastBoardDecision(record: PatientRecord): string | undefined {
    return (record.carePlans ?? [])
        .map((item) => item.issuedOn)
        .filter(Boolean)
        .sort()
        .at(-1);
}

type PatientRecordSummary = {
    diagnosis?: string,
    findings: string[],
    moreFindings: number,
    tmb?: string,
    lastBoardDecision?: string
};

export function summarizePatientRecord(record: PatientRecord, maxFindings = 4): PatientRecordSummary {
    const diagnosis = findMainDiagnosis(record);
    const findings = collectFindings(record);

    return {
        diagnosis: diagnosis ? [diagnosis.code.code, diagnosis.code.display].filter(Boolean).join(' ') : undefined,
        findings: findings.slice(0, maxFindings),
        moreFindings: Math.max(0, findings.length - maxFindings),
        tmb: tmbText(record),
        lastBoardDecision: lastBoardDecision(record),
    };
}

/** Counts per NGS section, for the section headers. */
export function ngsCounts(report: SomaticNGSReport) {
    const { results } = report;

    return {
        snv: results?.simpleVariants?.length ?? 0,
        cnv: results?.copyNumberVariants?.length ?? 0,
        dnaFusions: results?.dnaFusions?.length ?? 0,
        rnaFusions: results?.rnaFusions?.length ?? 0,
        rnaSeqs: results?.rnaSeqs?.length ?? 0,
    };
}

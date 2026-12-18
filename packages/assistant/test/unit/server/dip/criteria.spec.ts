// @vitest-environment node
import { describe, expect, it } from 'vitest';
import diagnosis from '../../../fixtures/mtb/query-a-diagnosis-C34.json';
import snv from '../../../fixtures/mtb/query-c-KRAS-p.G12C-one-letter.json';
import medication from '../../../fixtures/mtb/query-d-medication-sotorasib.json';
import cnv from '../../../fixtures/mtb/query-e-CNV-ERBB2-high-level-gain.json';
import fusion from '../../../fixtures/mtb/query-f-fusion-EML4-ALK.json';
import rdDiagnosis from '../../../fixtures/rd/d-diagnosis-marfan.json';
import rdGene from '../../../fixtures/rd/c-hpo-and-gene.json';
import { translateCriteria } from '../../../../src/runtime/server/dip/criteria';

describe('criteria translation', () => {
    it('translates MTB diagnosis and SNV criteria to the recorded bodies', () => {
        expect(translateCriteria('mtb', { diagnoses: ['C34'] })).toEqual(diagnosis.request.body.criteria);
        expect(translateCriteria('mtb', {
            genes: {
                operator: 'or',
                items: [{
                    gene: 'HGNC:6407', 
                    type: 'SNV', 
                    proteinChange: 'p.G12C', 
                }], 
            }, 
        })).toEqual({
            geneAlterations: {
                ...snv.request.body.criteria.geneAlterations,
                operator: 'or',
                items: [{
                    ...snv.request.body.criteria.geneAlterations.items[0],
                    gene: { code: 'HGNC:6407', system: 'https://www.genenames.org/' },
                }],
            },
        });
    });

    it('translates MTB medication, CNV, and fusion criteria', () => {
        expect(translateCriteria('mtb', {
            drugs: {
                operator: 'or', 
                items: ['L01XX73'], 
                usage: ['recommended'], 
            }, 
        })).toEqual({ medication: { ...medication.request.body.criteria.medication, operator: 'or' } });
        expect(translateCriteria('mtb', {
            genes: {
                operator: 'or',
                items: [{
                    gene: 'HGNC:3430', 
                    type: 'CNV', 
                    copyNumber: ['high-level-gain'], 
                }], 
            }, 
        })).toEqual({ geneAlterations: { ...cnv.request.body.criteria.geneAlterations, operator: 'or' } });
        expect(translateCriteria('mtb', {
            genes: {
                operator: 'or',
                items: [{
                    gene: 'HGNC:1316', 
                    type: 'Fusion', 
                    partner: 'HGNC:427', 
                }], 
            }, 
        })).toEqual({ geneAlterations: { ...fusion.request.body.criteria.geneAlterations, operator: 'or' } });
    });

    it('translates RD diagnosis, HPO, and variant criteria to the recorded bodies', () => {
        expect(translateCriteria('rd', { diagnoses: [{ system: 'orpha', code: 'ORPHA:558' }] })).toEqual(rdDiagnosis.submit.request.body.criteria);
        expect(translateCriteria('rd', {
            hpo: ['HP:0001166'],
            variants: [{ gene: 'HGNC:3603' }],
        })).toEqual(rdGene.submit.request.body.criteria);
    });
});

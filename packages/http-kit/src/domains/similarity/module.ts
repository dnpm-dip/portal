import { BaseAPI } from 'hapic';
import type { BaseAPIContext } from 'hapic';
import type {
    ExplanationRequest,
    ExplanationResult,
    ISimilarityAPI,
    IndexPatientView,
    SearchRequest,
    SearchResult,
    SimilarityConfig,
} from './types';

export class SimilarityAPI extends BaseAPI<{ useCase: string }> implements ISimilarityAPI {
    constructor(ctx: Omit<BaseAPIContext, 'options'> & { useCase: string }) {
        super({ client: ctx.client, options: { useCase: ctx.useCase } });
    }

    async getConfig(): Promise<SimilarityConfig> {
        const response = await this.client.get(`${this.options.useCase}/similarity/config`);

        return response.data;
    }

    async getIndexPatient(patientId: string, metric?: string): Promise<IndexPatientView> {
        const query = typeof metric === 'undefined' ? '' : `?metric=${encodeURIComponent(metric)}`;
        const response = await this.client.get(`${this.options.useCase}/similarity/patients/${encodeURIComponent(patientId)}${query}`);

        return response.data;
    }

    async search(request: SearchRequest): Promise<SearchResult> {
        const response = await this.client.post(`${this.options.useCase}/similarity/searches`, request);

        return response.data;
    }

    async explain(request: ExplanationRequest): Promise<ExplanationResult> {
        const response = await this.client.post(`${this.options.useCase}/similarity/explanations`, request);

        return response.data;
    }
}

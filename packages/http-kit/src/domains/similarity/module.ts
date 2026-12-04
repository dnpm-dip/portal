import { BaseAPI } from 'hapic';
import type { BaseAPIContext } from 'hapic';
import type {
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

    async getIndexPatient(patientId: string): Promise<IndexPatientView> {
        const response = await this.client.get(`${this.options.useCase}/similarity/patients/${encodeURIComponent(patientId)}`);

        return response.data;
    }

    async search(request: SearchRequest): Promise<SearchResult> {
        const response = await this.client.post(`${this.options.useCase}/similarity/searches`, request);

        return response.data;
    }
}

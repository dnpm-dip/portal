import { BaseAPI } from 'hapic';
import type { PatientFilter } from '../patient';
import type { IQueryAPI, QueryBase } from './types';

export class QueryAPI extends BaseAPI implements IQueryAPI {
    async getOne(
        useCase: string,
        id: string,
    ) : Promise<QueryBase> {
        const response = await this.call({ method: 'GET', url: `${useCase}/queries/${id}` });

        return response.data;
    }

    async getPatientFilter(
        useCase: string,
        id: string,
    ) : Promise<PatientFilter> {
        const response = await this.call({ method: 'GET', url: `${useCase}/queries/${id}/filters/patient` });

        return response.data;
    }
}

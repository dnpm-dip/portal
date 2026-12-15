import { BaseAPI } from 'hapic';
import type { BaseAPIContext } from 'hapic';
import type { ResourceCollectionResponse } from '../types';

import type {
    IPreparedQueryAPI,
    PreparedQuery,
    PreparedQueryCreate,
    PreparedQueryUpdate,
} from './types';

export class PreparedQueryAPI extends BaseAPI<{ useCase: string }> implements IPreparedQueryAPI {
    constructor(ctx: Omit<BaseAPIContext, 'options'> & { useCase: string }) {
        super({ client: ctx.client, options: { useCase: ctx.useCase } });
    }

    async create(data: PreparedQueryCreate) : Promise<PreparedQuery> {
        const response = await this.call({
            method: 'POST',
            url: `${this.options.useCase}/prepared-queries`,
            body: this.extendPayload(data),
        });

        return response.data;
    }

    async getOne(id: string) : Promise<PreparedQuery> {
        const response = await this.call({ method: 'GET', url: `${this.options.useCase}/prepared-queries/${id}` });

        return response.data;
    }

    async getMany() : Promise<ResourceCollectionResponse<PreparedQuery>> {
        const response = await this.call({ method: 'GET', url: `${this.options.useCase}/prepared-queries` });

        return response.data;
    }

    async update(id: string, data: PreparedQueryUpdate) : Promise<PreparedQuery> {
        const response = await this.call({
            method: 'PATCH',
            url: `${this.options.useCase}/prepared-queries/${id}`,
            body: this.extendPayload(data),
        });

        return response.data;
    }

    async delete(id: string) : Promise<PreparedQuery> {
        const response = await this.call({ method: 'DELETE', url: `${this.options.useCase}/prepared-queries/${id}` });

        return response.data;
    }

    protected extendPayload(data: Partial<PreparedQuery>) : Partial<PreparedQuery> {
        if (!data.name) {
            const now = new Date();
            const year = now.getFullYear();
            const month = String(now.getMonth() + 1).padStart(2, '0'); // Monat 0-basiert, daher +1
            const day = String(now.getDate()).padStart(2, '0');
            const hours = String(now.getHours()).padStart(2, '0');
            const minutes = String(now.getMinutes()).padStart(2, '0');
            const seconds = String(now.getSeconds()).padStart(2, '0');

            data.name = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
        }

        return data;
    }
}

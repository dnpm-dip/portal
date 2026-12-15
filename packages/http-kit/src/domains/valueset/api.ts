import { BaseAPI } from 'hapic';
import type { ResourceCollectionResponse } from '../types';
import type { IValueSetAPI, ValueSet } from './types';

export class ValueSetAPI extends BaseAPI implements IValueSetAPI {
    async getMany() : Promise<ResourceCollectionResponse<ValueSet>> {
        const response = await this.call({ method: 'GET', url: 'coding/valuesets' });

        return response.data;
    }

    async getOne(
        id: string,
        version?: string,
        filter?: string[],
    ) : Promise<ValueSet> {
        const query : string[] = [
            `uri=${id}`,
        ];

        if (version) {
            query.push(`version=${version}`);
        }

        if (filter && filter.length > 0) {
            for (const element of filter) {
                query.push(`filter=${element}`);
            }
        }

        const response = await this.call({ method: 'GET', url: `coding/valuesets?${query.join('&')}` });

        return response.data;
    }
}

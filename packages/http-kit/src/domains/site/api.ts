/*
 * Copyright (c) 2024.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { BaseAPI } from 'hapic';
import type { ISiteAPI, SiteResponse } from './types';

export class SiteAPI extends BaseAPI implements ISiteAPI {
    async getItems(useCase: string) : Promise<SiteResponse> {
        const response = await this.call({ method: 'GET', url: `${useCase}/sites` });

        return response.data;
    }
}

/*
 * Copyright (c) 2024.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { BaseAPI } from 'hapic';
import type { BaseAPIContext } from 'hapic';
import type { ResourceCollectionResponse } from '../types';
import type { IValidationAPI, ValidationReport, ValidationReportInfo } from './types';

export class ValidationAPI extends BaseAPI<{ useCase: string }> implements IValidationAPI {
    constructor(ctx: Omit<BaseAPIContext, 'options'> & { useCase: string }) {
        super({ client: ctx.client, options: { useCase: ctx.useCase } });
    }

    async getReportInfo() : Promise<ResourceCollectionResponse<ValidationReportInfo>> {
        const response = await this.call({ method: 'GET', url: `${this.options.useCase}/validation/infos` });

        return response.data;
    }

    async getReport(id: string) : Promise<ValidationReport> {
        const response = await this.call({ method: 'GET', url: `${this.options.useCase}/validation/report/${id}` });

        return response.data;
    }

    async getPatientRecord(id: string) {
        const response = await this.call({ method: 'GET', url: `${this.options.useCase}/validation/patient-record/${id}` });

        return response.data;
    }
}

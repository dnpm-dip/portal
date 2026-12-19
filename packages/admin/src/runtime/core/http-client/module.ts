import { BaseAPI } from 'hapic';
import type { IHTTPClient } from '@dnpm-dip/http-kit';
import type { ConnectionReport } from '../../domains/connection-report';
import type { IAdminAPIClient } from './types';

export class AdminHTTPClient extends BaseAPI implements IAdminAPIClient {
    constructor(client: IHTTPClient) {
        super({ client });
    }

    async getConnectionReport() : Promise<ConnectionReport> {
        const response = await this.call({ method: 'GET', url: 'admin/connection-report' });

        return response.data;
    }
}

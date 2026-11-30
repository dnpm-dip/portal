import {
    type IHTTPClient,
    PreparedQueryAPI,
} from '@dnpm-dip/http-kit';
import { QueryAPI } from '../../domains';
import type { IRDHTTPClient } from './types';

export class RDHTTPClient implements IRDHTTPClient {
    readonly query : QueryAPI;

    readonly preparedQuery : PreparedQueryAPI;

    constructor(client: IHTTPClient) {
        this.query = new QueryAPI({ client });
        this.preparedQuery = new PreparedQueryAPI({ client, useCase: 'rd' });
    }
}

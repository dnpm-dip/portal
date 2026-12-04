import {
    type IHTTPClient,
    type ISimilarityAPI,
    PreparedQueryAPI,
    SimilarityAPI,
} from '@dnpm-dip/http-kit';
import { QueryAPI } from '../../domains';
import type { IRDHTTPClient } from './types';

export class RDHTTPClient implements IRDHTTPClient {
    readonly similarity: ISimilarityAPI;

    readonly query : QueryAPI;

    readonly preparedQuery : PreparedQueryAPI;

    constructor(client: IHTTPClient) {
        this.similarity = new SimilarityAPI({ client, useCase: 'rd' });
        this.query = new QueryAPI({ client });
        this.preparedQuery = new PreparedQueryAPI({ client, useCase: 'rd' });
    }
}
